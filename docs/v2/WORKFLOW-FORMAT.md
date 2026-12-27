# Format de workflow v0 (`pjgen.workflow/v0`)

Contrat du module 1. Schéma machine : `v2/packages/workflow/schema/workflow.schema.json`
(JSON Schema 2020-12, structure). Contrôles sémantiques :
`v2/packages/workflow/src/validate.ts`, partagés avec le moteur, qui refait les
contrôles de politique et de contamination à l'exécution. Exemple de référence :
`pj-gen.workflow.yaml`, le pipeline actuel de pj-gen.

```sh
docs/v2/schema/validate.sh                 # valide pj-gen.workflow.yaml
docs/v2/schema/validate.sh autre.yaml      # valide un autre bundle
```

Le script tourne dans un conteneur jetable (`local/pj-gen:latest`, `--network none`,
`--read-only`, dépôt monté en lecture seule). Les dépendances (`yaml` 2.8.1,
`ajv` 8.17.1) sont installées dans un cache jetable, sans scripts d'installation.

## Principes

1. **Une donnée, pas du code.** YAML (ou JSON). Les ancres et alias YAML sont
   permis pour réutiliser une étape. Pas de script inline, pas d'`eval`.
2. **Le nécessaire pour exprimer pj-gen, pas plus.** Huit sortes d'étapes, une
   seule forme de condition, transitions vers l'avant uniquement.
3. **Tout ce qui boucle est borné, mais une borne n'est pas un échec.** Une boucle
   déclare `max_rounds`, une attente un `timeout`. Un saut en arrière est interdit :
   on écrit une `loop`. Une borne atteinte sans issue déclarée ouvre une **décision
   humaine** (gate implicite `bound_reached` : continuer N tours de plus, ou arrêter).
4. **Tout effet externe est nommé et idempotent** (`effects: external` exige
   `idempotency.key`).
5. **Le texte venant de l'extérieur est marqué** (`trust: untrusted`). Il n'atteint
   directement que des étapes sans outil ou en lecture seule. Ce qui en **dérive**
   ne touche une étape outillée qu'après une **analyse de sécurité** au verdict
   « sûr » (ou une levée humaine), sinon seulement isolée. Il n'obtient **jamais**
   de secret (§ Contamination).
6. **Ni secret ni adresse dans le fichier.** Modèles par alias, secrets par nom de
   variable seulement, liaison faite par le déploiement.

## Structure d'un bundle

```yaml
format: pjgen.workflow/v0        # version du FORMAT (const)
id: pj_gen                       # identifiant du bundle
version: 0.1.0                   # version du CONTENU (semver), figée par exécution avec le hash du fichier
entry: project                   # workflow par défaut
models:     { "@alias": { prefer: [...], fallback: [...] } }
config:     { name: { type, default } }     # réglages non secrets injectés par l'hôte → $config.name
handlers:   { pjgen.x.y: { does, source, effects } }   # code impératif restant, inventorié
policies:   { name: Policy }
schemas:    { name: { file, pointer } | { inline: <JSON Schema> } }
evaluators: { name: { kind: builtin|model_judge|command, handler, model?, schema? } }
artifacts:  { name: { path, format, schema?, trust? } }  # fichiers du dépôt de travail
defaults:   { budget, retry, policy, on_rate_limit: park }
workflows:  { id: { params, triggers, concurrency?, budget?, steps: [...], outputs? } }
```

Un bundle contient plusieurs workflows qui s'appellent (`kind: call`). pj-gen en
compte six : `project`, `build_full`, `micro_request`, `build_micro`, `deploy`,
`issue`.

## Étapes

Champs communs : `id` (snake_case, unique dans le workflow), `kind`, `description`,
`when` (condition ; si elle est fausse, l'étape est `skipped` et le flux passe à la
suivante), `inputs`, `outputs`, `next`, `on_failure`, `budget`, `retry`, `timeout`,
`effects`, `idempotency`, `resume`, `evaluators`, `handler`, `notes`.

| kind | Rôle | Champs propres | Exemple pj-gen |
|---|---|---|---|
| `generate` | appel structuré, sortie JSON validée par schéma, peu ou pas d'outils | `model`, `prompt`, `outputs.*.schema` (obligatoire), `policy`, `session` | architecture, task_breakdown, filtre de sécurité |
| `agent` | session agentique outillée (multi-tours) | `model`, `prompt`, `policy` (obligatoire), `session`, `outputs` optionnels | scaffold, implement_task, déploiement |
| `command` | action déterministe sans modèle | `handler` ou `exec` (argv, pas de shell), `poll` | push, porte CI, gel de la SPEC |
| `gate` | attente durable d'un humain ou d'un événement | `gate` | validation de SPEC, porte de déploiement, réponse dans l'issue |
| `evaluate` | verdict d'un évaluateur, comme une étape | `use` | final_verify |
| `loop` | itérations bornées d'un corps | `max_rounds`, `body`, `until`, `on_exhausted` | feature_check, request_check, cadrage |
| `foreach` | un corps par élément d'une liste | `foreach`, `body` | implement (tâches), request_check (requêtes) |
| `call` | sous-workflow | `workflow`, `inputs` | build_full, micro_request |

### Transitions

- Par défaut, une étape passe à la suivante de sa liste. Une étape réussie qui est
  la dernière d'un corps de `loop` déclenche le tour suivant (ou la sortie si
  `until` est vrai).
- `next` : une cible, ou une liste `[{ when, to }]` évaluée dans l'ordre (la
  première vraie gagne ; une branche sans `when` sert de défaut).
- `on_failure` : cible prise quand l'étape échoue *après* épuisement de `retry`.
  Sans `on_failure`, l'échec remonte : le workflow échoue, et un `call` échoue chez
  son appelant.
- Cibles : l'id d'une étape **plus loin** dans la même liste ou dans une liste
  englobante (vers l'avant seulement), ou bien `$next` (étape suivante, l'échec est
  ignoré), `$continue` (tour suivant de la boucle), `$break` (sortie de boucle,
  succès), `$end`, `$fail`, `$park` (sommeil jusqu'à reprise).
- Interdire les sauts arrière garantit que **tout cycle est une `loop` bornée**,
  donc visible, comptée et reprenable.

### Données

- **Entrées** (`inputs`, et `prompt.vars` pour les gabarits) : une référence
  `$...`, `{ artifact: nom }`, ou `{ value: littéral }`, avec au besoin
  `optional`, `max_chars`, `last: N` et `trust`.
- **Sorties** (`outputs.nom`) : `schema` (sortie JSON validée), `artifact` (fichier
  écrit), ou `type: json|text|file|commit|verdict`. Le moteur enregistre chaque
  sortie avec l'exécution de l'étape (checkpoint).
- **Références** (seules racines admises) :

  | Racine | Sens | Portée |
  |---|---|---|
  | `$params.x` | paramètre du workflow | workflow |
  | `$steps.<id>.output.<nom>` / `.status` | sortie ou statut d'une étape du même workflow | workflow |
  | `$artifacts.x` | artefact (contenu ; `exists` teste sa présence) | bundle |
  | `$config.x` | réglage hôte déclaré dans `config` | bundle |
  | `$loop.round / max_rounds / first / last / retrying` | compteur de la boucle englobante (1-based ; `retrying` = round > 1) | corps de `loop` |
  | `$item` | élément courant d'un `foreach`, ou d'un quantificateur dans `where` (le plus proche gagne) | `foreach`, `where` |
  | `$run.x` | contexte fourni par l'hôte : `id, tasks, stack, messages, access_inventory, history, head_sha, project, open_micro_requests, tasks_summary, terminal_step, ux_grid, ux_best_head` | partout |

  Les sorties d'un gate sont `action`, `text`, `actor`, `at`, plus les champs de
  son `input_schema` inline.

### Conditions

Forme structurée et sans effet de bord. **Tranché le 2026-12-26 : pas de CEL ni
d'autre langage d'expression en v0.** Le moteur évalue cette forme directement, et
le validateur contrôle chaque référence.

```yaml
when:
  all:
    - { eq: [$params.source, issue] }                     # eq ne lt lte gt gte
    - { in: [$steps.ci.output.ci.state, [success, failure]] }
    - not: { exists: $artifacts.design_mockup }
    - some: { in: $steps.audit.output.audit.features, where: { ne: [$item.status, ok] } }   # some every none
    - matches: [$steps.context.output.request, ["\\brewrite\\b", "refonte"]]               # RE2, insensible à la casse
```

Opérandes : une référence `$...` ou un littéral ; `{ lit: ... }` sert à échapper
une chaîne qui commence par `$`. Une référence absente vaut `null` (donc
`exists` est faux, et `eq` est faux sauf contre `null`).

### Boucles et `foreach`

```yaml
- id: request_rounds
  kind: loop
  max_rounds: 3                       # entier ou référence, obligatoire
  until: { every: { in: $steps.request_audit.output.verdict.needs, where: { eq: [$item.status, ok] } } }
  on_exhausted: $next                 # ou une liste [{ when, to }]
  body: [ ... ]
```

**Borne atteinte** (décision du user, 2026-12-26) : quand une `loop` épuise
`max_rounds` sans `on_exhausted`, ou qu'un `poll` atteint son `timeout` sans
`on_timeout`, le moteur **n'échoue pas**. Il ouvre un gate implicite
`bound_reached` (actions `extend` et `stop`), notifié sur `bound.channels` (défaut
`[ui]`). `extend` ajoute `bound.extend_by` tours (défaut : `max_rounds`) ou un
`timeout` de plus. `stop` va vers `bound.on_stop` (défaut `$fail`). Après
`bound.max_extensions` extensions, seule `stop` reste proposée. `on_exhausted`
(issue prévue par la conception, comme le « missing → échec » de `feature_check`)
et `bound` sont exclusifs. Toutes les bornes que pj-gen n'avait pas (cadrage,
cycles SPEC, déploiement, re-tri d'issue, attente d'un push manuel) utilisent
`bound`.

```yaml
- id: cadrage
  kind: loop
  max_rounds: 100
  until: { eq: [$steps.cadrage_input.output.action, generate_spec] }
  bound: { extend_by: 50, channels: [ui, github_issue] }
```

`foreach` : `items` (référence de liste), `as` (libellé), `live` (la liste est
relue avant chaque choix), `skip_when`, `order` (`sequential` ou `dag` :
`depends_on`, `barrier` pour la barrière de phase, `key`), `concurrency` (entier,
référence ou `{ min_of: [...] }`), `isolation: worktree`, `conflicts` (champ
`writes`, `hot_paths`, `solo_when_empty`), `merge` (`mutex`, `verify`,
`on_conflict: requeue_serial`, `on_regression: reset_and_requeue`),
`on_item_failure`. C'est tout le mécanisme de `taskBatch.ts` + `worktree.ts`,
déclaré.

### Modèles et capacités

```yaml
model:
  prefer: ["@local_small", "@opus"]     # essayés dans l'ordre
  fallback: [...]                       # repli si le préféré est indisponible (overloaded, provider_not_found)
  override: $config.step_models.issue_security   # réglage opérateur/projet, prioritaire
  eligibility: bench                    # un candidat non-Claude n'est retenu que si le banc l'admet pour CETTE étape
  requires: { tools: false, json_strict: true, vision: false, min_context_tokens: 32000, agentic: none, web: false, session_resume: false }
```

Le moteur retient le **premier candidat dont les capacités déclarées par
l'adaptateur couvrent `requires`** et, si `eligibility: bench`, que le registre du
banc admet pour l'id de l'étape. `agentic` ordonne `none < short < long` (voir
`ADAPTERS.md` § Limites des modèles locaux). Si aucun candidat ne convient,
l'étape échoue en `provider_not_found` **avant** tout appel.

### Politique d'outils et de sandbox

```yaml
policies:
  read_only_repo: { tools: read_only, fs: { root: workspace, write: false }, network: { mode: none }, sandbox: host_user }
  workshop: { tools: workshop, bash: true, fs: { root: workspace, write: true }, network: { mode: default },
              permissions: bypass, sandbox: container }
```

`tools` : `none | read_only | workshop | { allow: [...] }` (calqué sur les
politiques `noTools`, `readOnly` et `workshop` de claude-core). `mcp` : serveurs
autorisés, chacun avec un `when` (allowlist stricte, jamais la config de
l'utilisateur). `secrets.env` : **noms** de variables seulement.

`sandbox` : `host_user` (la session tourne avec l'utilisateur et l'environnement de
l'application, comme pj-gen aujourd'hui dans son conteneur), `container` (conteneur
jetable par session, garanti par le moteur), `none`.

`permissions` (tranché le 2026-12-26) : `guarded` **par défaut**, c'est la garde de
claude-core (`workshop` : `acceptEdits` et Bash ; `readOnly(root)` : chaque appel
d'outil est vérifié contre la racine). `bypass` (l'équivalent de
`--dangerously-skip-permissions`) n'est permis **qu'avec `sandbox: container`** ;
le validateur et le moteur l'imposent. Le moteur refuse une étape dont l'adaptateur
ne sait pas appliquer la politique.

### Budgets, retries, échecs

- `budget` : `max_turns`, `max_tokens`, `max_cost_usd`, `max_duration`, `scale`
  (multiplicateur, le `capMultiplier` des gabarits), `on_exceeded: fail | wrap_up |
  gate`. `wrap_up` reprend une fois la même session avec une consigne de
  conclusion et des plafonds réduits (le comportement actuel de pj-gen après un
  `timeout`). Un budget au niveau du workflow plafonne la somme de ses étapes.
- `retry` : `max_attempts`, `on` (types d'échec), `backoff`, `session: fresh |
  resume | fork_after_2`, `feed_failure` (la fin du message d'échec, expurgée, est
  ajoutée au prompt suivant).
- Types d'échec, normalisés par les adaptateurs (`ADAPTERS.md`) et complétés par le
  moteur : `rate_limit, auth_required, session_not_found, overloaded,
  budget_exceeded, policy_violation, timeout, aborted, schema_invalid,
  output_limit, provider_not_found, app_error, verify_failed, evaluator_rejected`.
- **Politique fixe du moteur, non surchargeable par étape en v0** :
  `rate_limit` → l'exécution s'endort jusqu'à `resetAt` (`$park`) et ne consomme
  pas de tentative ; `auth_required` → pause globale du fournisseur ;
  `session_not_found` → relance en session fraîche une fois, sans consommer de
  tentative ; `aborted` → arrêt (pause ou annulation de l'utilisateur).

### Écriture, commit et builtins (`core.*`)

Ce qui était du code par étape (écrire un fichier, committer, appeler git ou
GitHub, vérifier une longueur) est désormais **déclaré**, puis exécuté par le
moteur.

```yaml
outputs:
  arch:
    schema: arch_output
    write: { architecture: architecture_markdown, interfaces: interfaces_markdown }   # artefact ← champ
    publish: { stack: stack }                                                         # $run.stack ← champ
effects: workspace
commit: { message: "chore: track {task_key} done", vars: { task_key: $item.task_key } }
```

`write` et `commit` exigent `effects: workspace`. Le moteur écrit les artefacts
**après** la validation de la sortie et le passage des évaluateurs bloquants, puis
committe. Une valeur vide n'est pas écrite.

| Builtin | Sorte | Rôle |
|---|---|---|
| `core.write_artifact` | command | écrire explicitement un artefact (`artifact`, `content`) |
| `core.git.commit` | command | commit (`message`, `allow_empty`) |
| `core.git.push` | command, externe | push ; non-fast-forward → fetch + merge ; sortie `pushed \| conflict \| workflow_scope` |
| `core.git.save_branch` | command, externe | sauvegarde de l'état local sur une branche jetable poussée |
| `core.git.fast_forward_push` | command, externe | fast-forward de la branche, puis push |
| `core.git.remote_has_commit` | command | le commit local est-il sur le remote |
| `core.github.comment` / `core.github.close` | command, externe | commentaire / clôture d'issue (marqueur IA) |
| `core.github.ci_state` | command | `none \| pending \| success \| failure`, `has_workflows` |
| `core.github.issue_context` | command | demande d'issue bornée (commentaires, pièces jointes, texte PDF), sortie `untrusted` |
| `core.git.new_commit` / `core.git.no_history_rewrite` | évaluateur | au moins un commit / historique publié intact |
| `core.verify_stack` | évaluateur | `install`/`build`/`test` de `$run.stack`, dans la sandbox de l'étape |
| `core.check.min_length` / `core.check.nonempty` | évaluateur | contrôles de valeur (`value`, `min`) |

Un handler `core.*` inconnu est refusé par le validateur. Les autres namespaces
sont des handlers de l'hôte, déclarés dans `handlers` (avec `writes_run` : les
champs de `$run` qu'ils modifient, pour l'analyse de contamination).

### Évaluateurs attachés

```yaml
evaluators:
  - { use: new_commit }
  - { use: verify_stack, with: { kinds: { value: [test, build] } } }
  - { use: ux_judge, mode: record }      # note pour le banc, ne bloque pas
```

`mode: block` (défaut) : un refus fait échouer la tentative (`verify_failed` ou
`evaluator_rejected`), et `retry` s'applique. `mode: record` : le score est
seulement conservé, pour le banc. Même contrat de verdict pour tous (étape 4) :
`{ verdict: pass | fail | uncertain, score?, findings[], detail?, data? }`, un constat
étant `{ id?, severity?, message, evidence[], fix? }`.

Un évaluateur se déclare avec un `handler` (builtin ou handler de l'hôte, qui renvoie
`{ pass, detail }`) **ou** une `impl` enregistrée dans le moteur (`@pjgen/evaluators` :
`command`, `request_check`, `output_judge`, `ux_judge`, `security_verdict`), avec
`model`, `policy` et des paramètres par défaut `with`. Routage : `fail` (mode `block`) →
la tentative échoue en `evaluator_rejected`, les constats sont réinjectés si
`retry.feed_failure` (boucle de correction bornée par `retry.max_attempts`) ;
`uncertain` → `on_uncertain` (`gate` par défaut : porte humaine `accept / retry /
reject` ; ou `pass`, `fail`). Une étape `evaluate` expose
`$steps.<id>.output.<nom>.{verdict, pass, score, findings, …data}`. Une étape
`evaluate` dont l'évaluateur est un `model_judge` sans outil peut porter `clears_taint`
(c'est le cas de `security` et `spec_security`, évaluateur `security_verdict`).

### Contamination (décision 4, révisée par le user le 2026-12-27)

| Date | Décision | Raison |
|---|---|---|
| 2026-12-26 | Toute donnée dérivée d'une issue n'atteint une étape outillée qu'isolée (conteneur, sans réseau, sans secret). | Prudence par défaut face à l'injection de prompt. |
| **2026-12-27 (révisée)** | Le texte d'issue est supposé **grosso modo fiable** (ce sont les dépôts du user). Une **analyse de sécurité** sans outil décide : « sûr » → la contamination est levée et la suite tourne normalement (réseau, `guarded`) ; « suspect » ou « malveillant » → blocage, commentaire unique sur l'issue, porte humaine (lever ou abandonner) ; « incertain » (ou pas de verdict) → porte humaine. | L'isolation réseau systématique empêche de construire (installation de dépendances) pour un risque faible sur ses propres dépôts. La protection porte sur ce qui compte : repérer une tentative de hack (injection, exfiltration, demande de secrets, réseau suspect, élévation, modification de CI, d'attribution ou d'historique). |

Garde-fous conservés quoi qu'il arrive :
- **jamais de secret** pour une étape d'un run issu d'une issue, levé ou non. Le run
  garde une marque d'origine (`untrusted_origin`) que rien n'efface ; le validateur
  l'impose aussi, de façon statique ;
- `bypass` reste réservé à `sandbox: container` ;
- l'analyse elle-même tourne **sans outil** (`tools: none`, pas de MCP) sur le texte
  brut : titre, corps, commentaires et pièces jointes.

Deux niveaux, contrôlés par le validateur **et** à nouveau par le moteur à
l'exécution (défense en profondeur ; à l'exécution, c'est le moteur qui fait foi).

| Niveau | Quand | Politique effective exigée |
|---|---|---|
| **direct** | une entrée porte du texte non fiable : `trust: untrusted` explicite, paramètre `untrusted` (ou `caller` quand l'appelant passe une valeur non fiable), artefact `untrusted`, réponse d'un gate sur un canal externe (`github_issue`) | **sans outil** (`tools: none`, pas de MCP) ou **lecture seule** (`read_only`, `network: none`, pas de MCP) |
| **dérivé** (contamination du run) | dès qu'une étape a consumé du texte non fiable, tout ce qui suit dans le flux, appelés compris, est dérivé de ce texte : sorties de modèle, artefacts, tâches, dépôt de travail | sans outil, lecture seule, ou **isolée** : `sandbox: container`, `network: none`, aucun `secrets.env`, aucun MCP |

- `clears_taint` **sur une étape** (levée par verdict, distincte de la levée humaine) :

  ```yaml
  - id: security
    kind: generate            # obligatoirement generate, sans outil
    policy: no_tools
    outputs: { verdict: { schema: issue_verdict } }   # decision: safe|suspicious|malicious|uncertain, reasons[], signals[]
    clears_taint:
      when: { eq: [$steps.security.output.verdict.decision, safe] }
      verdict: $steps.security.output.verdict.decision   # tracé au journal (taint_cleared / taint_kept)
      reasons: $steps.security.output.verdict.reasons
      if_clean: freeze_spec   # optionnel : run propre → rien à analyser, aucun appel
  ```

  Le journal note `taint_cleared { by: evaluator, step, verdict, reasons }` ou
  `taint_kept`. Une levée humaine est notée `by: human` avec l'auteur. Dans pj-gen,
  il y a deux points de décision : `issue.security` (après la récupération du
  contexte complet), et `project.spec_security` pour une itération dont le cadrage
  s'est fait dans l'issue. Leurs routes vont vers `blocked` (commentaire) et
  `security_review` / `spec_review` (portes `lift` / `abandon`, `clears_taint`
  humain).
- `tainted_policy` sur une étape : la politique que le moteur applique **à la place
  de** `policy` quand le run est contaminé. Le validateur exige qu'elle soit sûre.
  Dans pj-gen, il ne reste que `no_tools` pour le cadrage (le MCP mémoire est coupé
  pendant un cadrage piloté par l'issue), la recherche web et context7. Les
  politiques `isolated` ne servent plus dans pj-gen ; elles restent possibles pour
  d'autres bundles.
- `trust: caller` sur un paramètre : aussi fiable que la valeur reçue. Un démarrage
  manuel est fiable ; un appel depuis le flux issue est non fiable.
  (`project.initial_prompt`, `micro_request.request`.)
- `gate.clears_taint: true` : une réponse **humaine** sur ce gate remet la
  contamination à zéro pour la suite. Seulement si `channels: [ui]` et sans
  `auto_when`. Dans pj-gen, c'est la porte de déploiement : le propriétaire relit
  le projet construit avant de lui rendre le réseau et les accès de déploiement.
  En mode auto, pas de session de déploiement du tout.
- L'analyse statique suit le **flux de contrôle** (une session agentique lit tout le
  dépôt : suivre seulement les références sous-estimerait la contamination). Elle
  suit les branches : `next`, `on_failure`, `on_timeout`, `bound.on_stop`, une étape
  sautée par `when`, et deux tours de boucle. Supprimer le verdict, ou n'avoir
  qu'une porte humaine sur une seule branche, est donc détecté. Elle ne sait pas
  corréler deux conditions ; le moteur suit la contamination réelle
  de chaque run (drapeau persistant + contamination par valeur) et refuse l'étape
  en `policy_violation`, **avant** tout appel au modèle.

### Gates

```yaml
gate:
  type: approval | input | choice
  actions: [validate, revise]
  input_schema: deploy_notes
  channels: [ui, github_issue, ntfy]
  correlate: $params.issue.id          # la réponse vise CETTE exécution
  accept_from: pjgen.github.issueRepliers
  precheck: pjgen.access.requireComplete
  auto_when: { eq: [$params.source, issue] }
  auto_action: validate
  timeout: 24h
  on_timeout: { action: generate_spec }   # ou { to: <cible> }
```

Un gate est un **checkpoint durable** : l'exécution n'occupe aucun slot pendant
l'attente, survit au redémarrage et reprend sur un événement corrélé. Dès qu'un
`timeout` est donné, `on_timeout` est obligatoire. Ce qui arrive par un canal
externe (commentaire d'issue) est `untrusted`.

### Reprise et idempotence (contrat du moteur)

- **Unité de checkpoint = l'étape.** Une étape `succeeded` n'est jamais
  réexécutée ; sa sortie enregistrée est réutilisée. Après un crash ou un
  sommeil, l'exécution reprend à la **première étape non terminée**, depuis son
  début, sauf `resume.mode: session` : la session du modèle interrompue est
  reprise (`--resume` + consigne de reprise), avec son numéro de tentative.
- `resume.skip_if` : test « déjà fait » évalué avant de lancer l'étape (maquette
  présente, scaffold déjà réussi dans une itération précédente).
- `effects` : `none` (rejouable à volonté), `workspace` (modifie le dépôt de
  travail ; rejouable parce que le dépôt est versionné et que le moteur repart du
  dernier commit de l'étape précédente), `external` (push, commentaire,
  déploiement : `idempotency.key` obligatoire ; le moteur enregistre la clé
  **avant** l'appel et ne refait jamais un effet dont la clé est déjà marquée
  réussie).
- Une exécution fige `format`, `version` et le **sha256 du bundle**. Modifier le
  fichier n'affecte que les exécutions suivantes.

## Validation

`validate.ts` exécute le schéma, puis ces contrôles sémantiques. Chacun est vérifié
par une mutation volontaire du fichier pj-gen : 16 mutations, toutes rejetées, dans
`v2/packages/workflow/test/validate.test.ts`.

| Contrôle | Mutation testée → message |
|---|---|
| références `$steps/$params/$config/$artifacts/$run` connues, sorties déclarées | `securty` → `unknown step` |
| `$loop`, `$item` dans leur portée, champs connus | `$loop.rounds` → `unknown loop field` |
| transitions vers l'avant uniquement, `$continue`/`$break` dans une boucle | `on_failure: triage` → `forward-only; use a loop` |
| boucle sans `max_rounds` | → `must have required property 'max_rounds'` |
| alias de modèle, politiques, schémas (fichier + export), évaluateurs, workflows appelés | `@haikou` → `unknown model alias` |
| `effects: external` sans clé d'idempotence | → `requires an idempotency key` |
| entrée non fiable vers une étape outillée en écriture ; valeur non fiable passée à un paramètre non déclaré `untrusted`/`caller` | `request_audit` en `workshop` → `untrusted input reaches…` |
| donnée dérivée vers une étape outillée non isolée ; `tainted_policy` non sûre ; `clears_taint` sur un gate automatique | `clears_taint` retiré de `issue.security` → `data derived from untrusted text reaches a tool-ful step…` |
| analyse de sécurité avec outils ; secrets pour un run issu d'une issue | `security` en `read_only_repo` → `a security analysis must be a tool-less generate step` ; `secrets.env` sur `workshop` → `secrets are never given…` |
| `permissions: bypass` hors `sandbox: container` | `workshop` en bypass + `host_user` → `bypass is only allowed with sandbox: container` |
| cadrage contaminé avec MCP mémoire ; `clears_taint` sur un gate automatique | → `untrusted input reaches…`, `clears_taint requires a human answer` |
| `bound` : `on_stop` vers l'arrière, `bound` + `on_exhausted`, `extend_by: 0` | → `forward-only`, `exclusive`, `must be >= 1` |
| handlers utilisés déclarés ; builders de prompt réellement exportés par `prompts/steps.ts` | — |

Premier passage sur `pj-gen.workflow.yaml` : une vraie erreur trouvée (le texte
d'une issue arrivait dans `project.initial_prompt`, qui n'était pas déclaré non
fiable), corrigée. État actuel : `OK pj_gen@0.1.0: 6 workflows, 74 steps, 19
handlers`.

## Lacunes : ce que le format n'exprime pas encore bien

Constatées en écrivant `pj-gen.workflow.yaml` (marquées `ÉCART` dans le fichier).

1. **19 handlers TypeScript** (37 avant les builtins `core.*` du 2026-12-26).
   Restent : la mise à jour de la base de pj-gen (tâches, accès, statuts), le rendu
   Markdown de verdicts JSON (`audit.write`, `micro.writeCheck`), le contrôle du
   DAG de tâches, le calcul du profil de gabarit et la politique GitHub propre à
   pj-gen (éligibilité, qui peut répondre). C'est la mesure de ce qui reste figé.
2. **Les prompts sont des builders TS** (`pjgen.prompts.archPrompt`), et le choix de
   variante est caché dedans (`archUpdatePrompt` si iteration > 1,
   `specRevisionPrompt`…). Il faut des gabarits Markdown versionnés pour que le
   prompt d'une étape soit éditable. Le prompt de `merge_resolve` est inline dans
   `githubService.ts` (placeholder `resumePrompt` dans le YAML : faux à corriger).
3. **Contamination : analyse de sécurité au lieu de l'isolation (révisée le
   2026-12-27)** (§ Contamination). Le risque assumé est qu'une injection que
   l'analyse ne repère pas aboutit dans une session outillée avec réseau, mais
   jamais avec un secret. La qualité de ce filtre se mesure au banc (module 5),
   avec des issues piégées.
4. **Pas de branches parallèles (fork/join).** pj-gen pousse et clôt une issue sans
   attendre la porte de déploiement du projet. Dans le format, `micro_request`
   appelle `deploy` en série.
5. **Pas de `finally` au niveau du workflow.** `settleForProject` en cas d'échec, le
   nettoyage des worktrees sur annulation et l'escalade d'une micro au niveau de
   l'engine passent par des `on_failure` ponctuels ou par le moteur.
6. **Bornes ajoutées là où pj-gen n'en a pas** : tours de cadrage (100), cycles
   cadrage/SPEC (20), tours de déploiement (50), re-tri d'une issue après
   précision (5), attente d'un push manuel (30 j). *Tranché le 2026-12-26 : on les
   garde ; les atteindre ouvre une décision humaine (`bound`), jamais un échec.*
7. **Délais conditionnels.** Le délai de 24 h (« valeurs par défaut appliquées »)
   ne vaut chez pj-gen que pour une issue ET `ready_for_spec`. Le format a un seul
   `timeout` par gate. Approximé.
8. **Router un échec selon son détail.** Le refus de push « workflow scope » (rester
   en `fixing`, réessayer à chaque tick) n'est pas distinguable d'une autre erreur :
   `on_failure` ne voit que le type d'échec.
9. **Interactions entre exécutions.** Une micro-requête ajoutée pendant une
   construction s'insère dans la boucle `implement` en cours (`append_task` →
   `appended`, `foreach.live`). Le format le permet par `live`, mais la
   *coordination* entre deux exécutions (qui possède le projet) relève du moteur.
10. **L'état du projet (`ProjectStatus`) est implicite.** Le format ne dit pas
    quelle étape correspond à `building`, `awaiting_deploy_approval`… L'UI devra
    dériver le statut de l'étape courante, ou il faudra un champ `status` par
    étape.
11. **Le contexte `$run` n'est pas typé** (liste fixe de champs fournis par
    l'hôte), et les sorties des handlers sont `type: json` sans schéma.
12. **La précédence des modèles est écrasée** en un seul `override` : la chaîne
    pj-gen (projet → réglage → gabarit → défaut) est résolue par l'hôte et
    `resolveProfile`.
13. **Les reprises « au prochain tick »** (tour de cadrage rejoué au bout de 30 min,
    génération de SPEC retentée toutes les 30 min) sont une politique du moteur,
    pas des `retry` d'étape.
14. **Ce qui reste volontairement hors format** : file globale et quota
    (`maxConcurrentBuilds`, pool de sessions, réserve), pause et reprise globales,
    reprise au démarrage (`MAX_AUTO_RESUMES`), commandes utilisateur
    pause/annuler/relancer. C'est l'API du moteur.

## Évolutions du format

Tant que le moteur n'exécute pas réellement pj-gen, le format reste
`pjgen.workflow/v0` et peut casser sans préavis. Ensuite il passe en
`pjgen.workflow/v1`, figé : tout changement incompatible exigera un `v2` et un
convertisseur.
