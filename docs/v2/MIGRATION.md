# Migration de pj-gen sur le moteur v2

La migration est l'étape la plus risquée du plan : c'est là que le moteur touche la prod.
On la fait donc par morceaux (motif « figuier étrangleur »). Chaque morceau remplace une
partie de la boucle d'étapes codée en dur, derrière un drapeau, et garde **exactement**
le comportement observable : step_runs, statuts, issues GitHub, transitions de projet.

## Étape 5a — flux micro (branche `v2/etape-5`, 2026-12-27)

`PJGEN_ENGINE_V2=micro` : le cycle court d'une micro-modification (implement_task →
request_check → final_verify) passe par le workflow `build_micro` de
`pj-gen.workflow.yaml`, exécuté par `@pjgen/engine`. Sans le drapeau, aucun code v2
n'est chargé (`deps.v2` n'est pas construit).

**Ce qui change de mains.**
- Le moteur reprend la boucle d'étapes : tâches (foreach `live`), boucle de contrôle de
  la demande, boucle de vérification finale. Il prend aussi les reprises (checkpoints
  SQLite), les limites d'usage (le run est parqué, puis la session est reprise) et la
  pause et l'annulation (`halt()` / `stop()`).
- L'`Engine` historique garde le cycle de vie du projet :
  - `building` → `awaiting_deploy_approval`, `deployed` ou `failed` ;
  - le solde des micro-requêtes ;
  - l'escalade vers une itération complète ;
  - la porte de déploiement.
- Les appels de modèle passent toujours par `executeClaudeRun`, au travers de
  `server/src/v2/runnerAdapter.ts`. Le routage des modèles, les plafonds, les outils, les
  journaux de l'UI, l'usage et le quota sont donc ceux d'avant. La garde
  `undoPublishedRewrite` est appliquée dans l'adaptateur.

**Où sont les choses.**

| Fichier | Rôle |
|---|---|
| `server/src/v2/bridge.ts` | un moteur et une base par projet (`<dataDir>/v2/<projectId>.db`) ; handlers `pjgen.*` du flux micro ; services `core.*` (git, vérification) ; prompts historiques |
| `server/src/v2/runnerAdapter.ts` | adaptateur de modèle sur `executeClaudeRun` ; étiquettes de step_runs identiques (`T04`, `check-t04`, `fix-t04-1`) |
| `server/src/pipeline/engine.ts` | branchement : `isMicro && deps.v2?.enabled('micro')` |
| `server/test/v2micro.test.ts` | parité, 7 scénarios repris de `micro.test.ts` et `requestCheck.test.ts` (demande manuelle, correction après un manque, abandon après les tours, issue en mode auto, tâche en échec, limite d'usage, pause et reprise) |

**Ajouts au moteur pour la migration.**
- `halt(runId)` / `stop(runId)` : une pause n'use pas de tentative, et l'étape reprend
  avec sa session.
- Les services `core.*` peuvent répondre de façon asynchrone.
- Une étape parquée (limite d'usage ou pause) reprend sa session.
- `RunRequest.context` (clé, élément, tour) sert aux étiquettes de l'hôte. Il n'entre
  jamais dans le prompt.

**Ajouts au workflow.**
- `request_audit` est maintenant l'évaluateur `request_check`.
- Le rapport est écrit par une étape `request_report`.
- `collect_requests` lit les requêtes à contrôler **après** l'implémentation.
- `ux_judge` est déclaré.

**Écarts connus (5a), à résorber dans les étapes suivantes.**
1. **Portes humaines du moteur sans interface.** Une action suspecte, un verdict
   incertain ou un effet incertain fait échouer le cycle, avec la raison. Un nouvel essai
   repart sur un run neuf.
2. **Diff de la requête calculé une seule fois**, après l'implémentation. L'ancien code
   le recalculait à chaque tour. Le juge agentique relit de toute façon le code.
3. **Échec de l'audit d'attribution dans `final_check`** : l'étape échoue directement.
   L'ancien code lançait d'abord une session de correction. Dans les deux cas, on finit
   par une escalade.
4. Pas de ligne « vérification finale OK » dans `docs/PROGRESS.md`. Le commit
   `chore: final verification passed` est fait comme avant.
5. **Mode simulation** : le faux CLI ne committe pas. Chaque session agentique compte
   donc comme un commit, comme l'ancien saut de `requireNewCommit`.
6. **Modèles** : c'est `resolveModel` (réglages, projet, palier) qui choisit, pas l'alias
   du bundle. Cela reste vrai tant que l'adaptateur est celui de pj-gen.
7. **Prompt de reprise** : après un échec, le moteur ajoute « Previous attempt failed (…) »
   au prompt de l'étape. L'ancien code passait la fin de la sortie à `implementTaskPrompt`.
   Une reprise de session renvoie le prompt de l'étape, pas `resumePrompt()`.

## Suite proposée

- **5b — essai en prod du flux micro**. On pose `PJGEN_ENGINE_V2=micro` dans
  `projects/pj-gen/.env`, puis on déploie. Retour arrière : retirer la variable et
  redémarrer. Les runs du moteur restent dans `<dataDir>/v2/` pour l'analyse.
- **5c — portes dans l'UI** : fait avec l'Atelier (étape 6, 2026-12-27). Une porte ouverte
  met le projet en `paused_user` avec le message de la porte, le run reste ouvert ; la
  réponse dans l'onglet Décisions le re-file et le moteur reprend où il s'était arrêté.
  Cela lève l'écart 1.
- **5d — adaptateur `claude-cli` (garde claude-core, jeton partagé)** à la place de
  `runnerAdapter.ts`. Il faut d'abord que ses événements alimentent step_runs et les
  journaux.
- **5e — `build_full`**, puis le flux `issue`, puis le cadrage. La boucle UX tourne déjà pour les
  demandes classées `ux` (voir ci-dessous) ; le testeur reçoit son navigateur du pont.

## Aiguillage des demandes (2026-12-30)

`build_micro` a une partie commune (implémentation, contrôle de la demande, vérification finale) et
une partie dynamique : `classify` donne la nature de la demande, puis un `call` lance le
sous-workflow correspondant (`request_ux`, `request_bug`, `request_performance`). `other`, ou une
classification ratée, va droit au contrôle commun. Un sous-workflow en échec ne bloque pas la demande.

- L'aiguillage est dans `build_micro` et pas dans `issue` : c'est le seul workflow que pj-gen exécute
  sur le moteur. Il vaut donc aussi pour les micro-modifications faites à la main. Une issue de
  portée complète (« refonte », « nouvelle page »…) part toujours dans la construction complète, sans aiguillage.
- **Ajouter une catégorie**, sans code : 1. la valeur dans `schemas.request_kind` ; 2. sa description
  dans le prompt de `classify` ; 3. une branche `next` et une étape `call` ; 4. le sous-workflow.
  Le modèle écrit dans une étape ajoutée est respecté (`ownModel` dans `runnerAdapter.ts`).
- Les sous-workflows reçoivent la tâche reformulée, jamais le texte brut de l'issue.
- Navigateur du testeur UX : `@playwright/mcp`, avec le Chromium le plus récent de
  `~/.cache/ms-playwright` ou `PJGEN_BROWSER_PATH`. Sans navigateur, la boucle UX est sautée.
