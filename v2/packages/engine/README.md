# @pjgen/engine — moteur durable du format v0

Ce paquet exécute un bundle `pjgen.workflow/v0` (voir `docs/v2/WORKFLOW-FORMAT.md`).
L'état vit dans une base SQLite et survit à un `kill -9`. Il n'a pas d'autre
dépendance d'exécution que `@pjgen/workflow` (le validateur, avec `yaml` et `ajv`).

```sh
v2/run.sh --net npm ci --ignore-scripts   # une fois : dépendances (conteneur jetable, réseau)
v2/run.sh npm test                         # 50 tests, conteneur jetable sans réseau
v2/run.sh npx tsc -p tsconfig.json         # vérification de types
```

## Choix techniques

- **SQLite via `node:sqlite`** (`DatabaseSync`), sans module natif à compiler.
  claude-core l'utilise déjà. Le paquet reste en « 1.1 Active development » dans
  Node 22 et affiche un avertissement expérimental ; c'est pourquoi tout l'accès
  passe par `Store` (`src/store.ts`), et `better-sqlite3` (API quasi identique)
  peut le remplacer sans toucher au moteur. Réglages : WAL, `synchronous=FULL`,
  tables `STRICT`.
- **TypeScript exécuté directement** : Node ≥ 22.18 retire les types sans étape de
  build. On se limite donc à une syntaxe effaçable (`erasableSyntaxOnly`, pas
  d'`enum`) et à des imports en `.ts`.
- **Rejeu déterministe** (le modèle d'Inngest et de Restate) : `drive()` parcourt
  le workflow depuis le début à chaque fois.
  - Une étape dont le checkpoint est terminal (réussie, échouée ou sautée) n'est
    **jamais** réexécutée : sa sortie et sa transition enregistrées sont reprises.
  - Tout choix qui dépend d'un état modifiable (`when`, `until`, choix d'un élément
    de `foreach`, réponse d'une porte, décision de borne) est enregistré la première
    fois. Le rejeu reprend donc le même chemin et s'arrête à la première étape non
    terminée.
- **Clés d'étape** : chemin complet, par exemple
  `issue/triage#1/micro>micro_request/build>build_micro/implement[T3]/implement_task`
  (`#n` désigne un tour de boucle, `[k]` un élément, `>wf` un appel).

## Garanties et leur test

| Garantie | Comment | Test |
|---|---|---|
| une étape réussie n'est pas rejouée, reprise à la première non terminée | checkpoint `steps` + `decisions` | `durability` : `kill -9` pendant `implement_task` → `security` et `qualify` restent à 1 appel |
| reprise de session agentique | `session_id` écrit dès l'événement `init`, passé en `resumeId` si `resume.mode: session` | idem, 2e appel avec `resume` |
| effet externe au plus une fois | clé d'idempotence notée **avant** l'effet, résultat après ; après un crash entre les deux : `reconcile` du handler, sinon porte humaine `effect_uncertain` (le moteur ne devine jamais) | `kill -9` juste après / juste avant la fermeture d'issue → une seule ligne au registre factice |
| borne atteinte = décision humaine | porte implicite `bound` (`continue` / `stop`), `extend_by`, `max_extensions`, `on_stop` | `bounds-gates` |
| portes durables | ligne `gates` + délai ; `answer()` vérifie action, canal, schéma d'entrée, `accept_from`, `precheck` ; `tick()` applique `on_timeout` | `bounds-gates`, `durability` (autre processus) |
| contamination (défense en profondeur) | voir ci-dessous | `policy-budget` |
| un seul moteur par base | bail `lease` renouvelé tous les ttl/3 (horloge réelle) ; un 2e moteur refuse de démarrer ; bail expiré repris après crash ; `engine.close()` le libère | `durability` : 2 processus, le 2e refuse ; après `SIGKILL` + expiration, reprise |
| versions de bundle | chaque bundle est gardé par sha (`bundles`) ; un run termine sur SA version, les nouveaux prennent la dernière (`bundle_pinned` au journal) | `versions` |
| budgets | budget du run (`maxRunCostUsd`, `workflow.budget`) vérifié **avant** l'appel ; plafond d'étape ; `on_exceeded: wrap_up` | `policy-budget` |
| retries, rate limit | `retry.on`, `feed_failure`, sessions `fork_after_2` ; `rate_limit` → run `paused` jusqu'à `resetAt`, sans consommer de tentative | `policy-budget` |

**Contamination à l'exécution.** Mêmes règles que le validateur, appliquées aux
valeurs réelles :
- une valeur directement non fiable (`trust: untrusted`, paramètre `untrusted` ou
  `caller` marqué par l'appelant, réponse d'une porte sur un canal externe) contamine
  le run ;
- un run contaminé bascule sur `tainted_policy` ;
- une analyse de sécurité sans outil (`clears_taint` sur l'étape) au verdict « sûr »
  lève la contamination ; le journal note le verdict et ses raisons. Un run propre
  saute l'analyse (`if_clean`). La marque d'origine `untrusted_origin` n'est jamais
  effacée : un run issu d'une issue n'obtient jamais de secret ;
- l'étape est refusée en `policy_violation`, **avant** l'appel au modèle, si la
  politique effective n'est pas sûre ;
- `bypass` hors conteneur est refusé, de même qu'une politique `container` quand le
  déploiement n'en fournit pas (`containerSandbox`) ;
- seule une réponse humaine dans l'UI sur une porte `clears_taint` décontamine ;
- un handler ne peut écrire que les champs `$run` qu'il déclare (`writes_run`).

## API

```ts
const engine = new Engine({ bundle, store: new Store('runs.db'), adapters: [new FakeAdapter({ id: 'claude-cli', script })],
  handlers: { 'pjgen.tasks.apply': (ctx) => ({ run: { tasks: … } }) }, services, config, containerSandbox: true });
const id = engine.startRun({ workflow: 'issue', params: { … }, untrusted: ['initial_prompt'], state: { head_sha: '…' } });
await engine.drive(id);                    // → 'succeeded' | 'failed' | 'waiting' | 'sleeping' | 'paused' | 'queued'
engine.openGates(id); await engine.answer(gateId, { action, text, data, channel: 'ui', actor });
await engine.tick();                       // réveils, délais de portes, runs en file
await engine.recover();                    // au démarrage : runs restés `running` après un crash
engine.events(id, afterSeq);               // journal (étapes, appels modèle, effets, contamination, portes)
```

- **Adaptateurs** : `ModelAdapter` de `docs/v2/ADAPTERS.md` (`src/adapter.ts`). Seul
  `FakeAdapter` existe, piloté par un script ; les vrais adaptateurs arrivent à
  l'étape 3.
- **Handlers** : `HandlerSpec { run, reconcile? }` (`src/handlers.ts`).
- **Builtins `core.*`** : ils reposent sur un `CoreServices` injecté
  (`src/builtins.ts`). `FakeServices` (`src/fakes.ts`) est un répertoire avec un
  registre `ledger.jsonl` qui sert de « monde extérieur ».

## Limites v0 (connues)

- `foreach` est séquentiel. `concurrency`, `isolation: worktree`, `conflicts` et
  `merge` sont lus mais pas appliqués : ce sera à la migration, avec les worktrees
  réels.
- Seuls les schémas `inline` sont validés par le moteur ; ceux déclarés par fichier
  sont fournis via l'option `schemas` (le lien avec les zod de pj-gen viendra à la
  migration).
- Le repli sur un autre modèle n'a lieu qu'à la sélection, pas après une panne du
  fournisseur. Les évaluateurs (`impl`) sont exécutés depuis l’étape 4 (`@pjgen/evaluators`).
- `on_exceeded: gate` est traité comme un échec.
- Les attentes (`backoff`) ne sont pas appliquées entre deux tentatives.
