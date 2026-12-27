# Mini-étude : LangGraph, Temporal, Dify/n8n, Inngest, Restate

But : reprendre les bonnes idées (format, reprise d'état durable, checkpoints,
gates humains, retries) avant d'écrire le moteur (module 2), et décider si une
dépendance vaut le coup. Les faits ont été vérifiés le 2026-12-26 dans la
documentation officielle (Context7 et sites des projets). Les sources sont en fin
de document.

## Ce que fait chacun

| Outil | Modèle d'exécution | Persistance | Gate humain | Retries | Licence |
|---|---|---|---|---|---|
| **LangGraph** (JS/Python) | graphe d'état écrit en code (nœuds et arêtes), exécuté superstep par superstep | *checkpointer* par `thread_id` ; SQLite via `@langchain/langgraph-checkpoint-sqlite` (better-sqlite3) | `interrupt()` dans un nœud, reprise par `Command({ resume })`. **Le nœud interrompu repart de son début.** | `retryPolicy` par nœud, à activer (`maxAttempts`…) | MIT (lib) |
| **Temporal** | workflow = code **déterministe**, rejoué depuis un historique d'événements ; les effets de bord vont dans des *activities* | serveur séparé ; SQLite **réservé au dev et aux tests**, prod = PostgreSQL, MySQL ou Cassandra | signaux et updates | politique de retry par activity (intervalle, coefficient, `maximumAttempts`) | MIT |
| **Dify** | app = DSL YAML (`kind: app`, `version`, `workflow.graph.{nodes,edges}`), nœuds typés (llm, code, loop, iteration…) | plateforme (Postgres, Redis…) | — (orienté app LLM) | par nœud | Apache 2.0 **modifiée** (pas de multi-tenant, logo obligatoire côté front) |
| **n8n** | workflows JSON (nœuds et connexions), édités visuellement | plateforme | nœud d'attente ou d'approbation | par nœud | *Sustainable Use License* (fair-code : usage interne ou non commercial) |
| **Inngest** | fonctions découpées en `step.run()` mémoïsés : le handler est rejoué, les étapes réussies ne sont pas réexécutées | serveur en binaire unique, SQLite par défaut (Postgres en option) | `step.waitForEvent(id, { timeout, match })`, qui renvoie `null` au timeout | par étape | SSPL (serveur), SDK Apache |
| **Restate** | journal durable : les étapes réussies sont rejouées depuis le journal, la reprise se fait à la première étape non finie | binaire unique, sans base externe | *awakeables*, signaux, *workflow promises* (survivent aux redémarrages) | par `ctx.run` | BSL (serveur), SDK MIT |

## Ce qu'on reprend

1. **Le workflow est une donnée versionnée.** Le DSL Dify met `kind` et `version`
   en tête, refuse ou signale un import de version différente, et détecte une
   édition concurrente par le hash du brouillon. Chez nous : un en-tête
   `format: pjgen.workflow/v0` plus `version`, et le hash du document figé dans
   chaque exécution. Une exécution ne change jamais de définition en cours de route.
2. **Checkpoint à la frontière d'étape, jamais au milieu.** C'est le cas du
   superstep LangGraph, de `step.run` chez Inngest, du journal Restate et des
   activities Temporal. Une étape réussie a sa sortie enregistrée et **n'est jamais
   rejouée**. Une étape interrompue est rejouée **depuis son début**. Le format en
   tire la conséquence : chaque étape est rejouable (idempotente), ou déclare
   comment elle reprend (`resume: session`, c'est-à-dire `--resume` de la session
   Claude, comme pj-gen le fait déjà).
3. **Les effets de bord externes sont isolés et nommés.** Temporal les met dans des
   activities, Inngest dans `step.run`. Chez nous : `effects: external` sur une
   étape (push, commentaire GitHub, déploiement), et jamais de retry automatique
   sans clé d'idempotence.
4. **Un gate humain est une attente durable d'un événement, avec un délai.**
   Inngest : `waitForEvent`, qui renvoie `null` au timeout. Restate : awakeable.
   LangGraph : `interrupt`. Chez nous : `kind: gate`. Dès qu'un `timeout` est donné,
   `on_timeout` devient obligatoire. Un `auto_when` permet de franchir le gate
   automatiquement (par exemple, la SPEC d'une issue validée sans clic).
5. **Le retry est déclaré par étape et reste distinct des boucles métier**
   (`retryPolicy` LangGraph, `RetryPolicy` Temporal). On sépare `retry` (refaire le
   même travail après une panne technique) et `loop` (nouvelle itération métier,
   bornée, comme les fix rounds).
6. **Une limite d'usage met en sommeil, elle n'échoue pas.** Restate et Inngest
   suspendent sans garder de worker actif. pj-gen fait déjà la même chose (parking
   jusqu'à `resetAt`) ; le moteur l'étend à tout adaptateur.
7. **Les événements sont corrélés explicitement** (Inngest : `match: data.invoiceId`).
   Une réponse dans une issue GitHub doit viser *cette* exécution : c'est le rôle de
   la clé `correlate` sur le gate.

## Ce qu'on ne reprend pas

- **Le workflow en code déterministe de Temporal.** Exiger du code rejouable (pas de
  `Date`, pas d'I/O hors activity) est une contrainte trop forte pour un format
  édité par une UI. Notre graphe est une donnée ; le moteur est le seul code.
- **Le modèle « état global + reducers » de LangGraph.** Il est puissant mais
  difficile à éditer. On préfère des entrées et sorties typées par étape et des
  artefacts nommés (fichiers du dépôt), plus proches de ce que fait pj-gen.
- **Le canevas visuel de Dify ou n8n comme source de vérité.** Dify stocke la
  `position` des nœuds dans le fichier. Chez nous l'UI (module 6) est une vue du
  YAML, pas l'inverse.

## Dépendance ? Non, pas pour le moteur

| Option | Verdict | Raison |
|---|---|---|
| Temporal | **non** | il faut un serveur séparé et PostgreSQL en prod (SQLite = dev seulement) : disproportionné pour un homelab sur un seul hôte ; et le modèle déterministe ne convient pas à un format éditable |
| LangGraph JS | **non** | il entraîne `@langchain/core` (peer dep) et sa vision du LLM ; nos étapes appellent surtout le CLI Claude (claude-core), que LangGraph ne connaît pas ; sa reprise (nœud rejoué depuis le début) est ce que notre moteur fera aussi, en quelques centaines de lignes sur SQLite |
| Dify, n8n | **non** | plateformes complètes, licences restrictives (Apache modifiée pour Dify, fair-code pour n8n), impossibles à embarquer |
| Inngest, Restate | **non**, mais à garder en tête | ce sont les modèles mentaux les plus proches de notre besoin (étapes mémoïsées, attente durable d'un événement, binaire unique), mais leurs serveurs sont sous SSPL ou BSL et ajoutent un processus à opérer ; si le moteur maison devient un gouffre, **Restate** est le repli le plus crédible (binaire unique sans base externe, SDK TS sous MIT) |

**Recommandation : un moteur maison minimal sur SQLite** (better-sqlite3, déjà
présent), qui reprend le contrat d'Inngest et Restate : *une étape = une unité
mémoïsée ; reprise à la première étape non terminée ; attente durable d'un
événement, avec délai*. Aucune dépendance d'orchestration. Pour les conditions, pas
de langage d'expression embarqué en v0 (voir `WORKFLOW-FORMAT.md` § Conditions).
CEL, qu'Inngest utilise pour `if`, reste l'option si la forme structurée devient
trop lourde. *Tranché le 2026-12-26 : forme structurée pour la v0, pas de CEL.*

## Sources consultées

- LangGraph JS, docs.langchain.com/oss/javascript/langgraph : `interrupts`,
  `checkpointers` (thread_id, modes de durabilité exit/async/sync),
  `fault-tolerance` (retryPolicy), `functional-api` (effets de bord dans `task`) ;
  npm `@langchain/langgraph-checkpoint-sqlite` 1.1.1 (MIT, peer `@langchain/core`).
- Temporal, docs.temporal.io : workflows TypeScript (sandbox déterministe), replay
  (les activities ne sont pas rejouées), retry policies, persistance (« SQLite is for
  development and testing only »), small-deployment.
- Dify, dépôt langgenius/dify : `LICENSE`, `api/services/app_dsl_service.py`
  (kind/version/import), `api/models/workflow.py` (graph nodes/edges, loop/iteration),
  OpenAPI d'export et d'import du DSL (`draft_hash`).
- n8n : docs.n8n.io/sustainable-use-license.
- Inngest, inngest.com/docs : durable-workflows, step.waitForEvent, self-hosting
  (SQLite par défaut) ; dépôt inngest/inngest, `LICENSE.md` (SSPL plus une licence
  Apache future).
- Restate : restate.dev (FAQ : binaire unique, BSL, SDK MIT) ;
  docs.restate.dev/develop/ts/external-events (signaux, awakeables, promises).
