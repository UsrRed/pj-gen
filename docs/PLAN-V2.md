# Plan v2 — orchestrateur modulaire (successeur de pj-gen)

Décidé le 2026-12-26. Objectif : un orchestrateur de projets type pj-gen, propre,
à l'UX soignée, aux workflows d'IA **éditables** et **multi-fournisseurs**
(Claude, mais aussi modèles locaux type qwen via une API compatible OpenAI).

## Principe directeur : pas de réécriture big-bang

pj-gen a ses étapes codées en dur (`server/src/pipeline/steps.ts`,
`server/src/prompts/steps.ts`) : c'est ce qui le rend figé. Plutôt que de tout
réécrire d'un coup (effet « second système » : des mois sans rien d'utilisable
pendant que pj-gen pourrit), on construit des **modules indépendants**, chacun
utile seul, et **pj-gen en est le premier client**. Quand les briques sont
stables, la nouvelle app n'est qu'une UI posée dessus et pj-gen s'éteint.

**Critère de sortie de chaque étape : pj-gen tourne dessus en prod.**

## Multi-fournisseurs : par étape, sur preuve

Le vrai risque n'est pas l'éditeur de workflows, c'est de croire qu'un modèle
local tiendra l'agentique long multi-outils de Claude (cf. l'expérience borgne).
Les modèles locaux sont bons pour : classer, résumer, extraire, juger sur grille,
avec sortie JSON contrainte et peu d'outils. Chaque étape d'un workflow déclare
donc un modèle préféré + un repli, et **le banc (module 5) décide** si qwen a le
droit de tenir l'étape.

## Modules et ordre

| # | Module | Rôle |
|---|---|---|
| 0 | Boucle UX | navigateur headless piloté par un agent + juge séparé, scénarios et grille fixes, seuil 90 % |
| 1 | Format de workflow | un workflow = des données (graphe d'étapes JSON/YAML versionné), pas du code |
| 2 | Moteur | exécute le graphe : état durable SQLite, reprises, gates humains, budgets |
| 3 | Adaptateurs modèles | interface unique + capacités déclarées (outils, JSON strict, vision, contexte) : Claude Code CLI (= claude-core), API Anthropic, OpenAI-compatible (Ollama/vLLM) |
| 4 | Évaluateurs | tests, request_check, juge UX, juge de sortie — servent à la qualité ET à l'éligibilité des modèles |
| 5 | Banc modèles | rejoue des cas réels d'une étape sur qwen vs Claude et note |
| 6 | Nouvelle UI | éditeur de workflows, suivi live, gates — passe elle-même la boucle UX |

Ordre : **0 → 1 → 2 → 3 (Claude seul) → 4 → migration pj-gen sur le moteur →
3 (qwen) + 5 → 6.** Avant d'écrire le moteur : mini-étude LangGraph / Temporal /
Dify-n8n pour reprendre les idées (format, reprise d'état) sans forcément en
dépendre (préférence local-first, maîtrise totale).

## TODO

### Étape 0 — Boucle UX sur pj-gen (en cours depuis 2026-12-26)
Outillage : `ux/` (voir `ux/README.md`), une commande : `ux/boucle.sh [--tours N]`.
- [x] Navigateur headless pilotable par un agent comme Claude in Chrome, mais
      sans intervention humaine : `claude -p` + serveur MCP Playwright
      (`mcr.microsoft.com/playwright/mcp`, Chromium headless, desktop + iPhone)
- [x] Lancer pj-gen en mode `start:fake` isolé (jamais la prod) : `ux/app.sh up`,
      conteneur jetable, arbre de travail, données de démo (cadrage, échec, déploiement)
- [x] Scénarios fixes : `ux/scenarios.md` (S1–S6 desktop, M1–M4 mobile)
- [x] Grille pondérée fixe : `ux/grille.md` (27 critères, 6 axes) → score
      calculé par `ux/score.py`, pas par le juge
- [x] Juge séparé du correcteur : ne voit que captures + journaux factuels du
      testeur + scénarios + grille (dossier temporaire hors dépôt, outil Read seul)
- [x] Captures archivées par itération (`ux/runs/<date>-iterN/`), 3 tours max
- [x] Rapport initial : 50.9/100 (`ux/runs/2026-12-26-iter1/rapport.md`)
- [x] Grille v2 (2026-12-26) : axe G « Qualité visuelle » (15 pts, niveaux ancrés),
      confirmation par médiane de 3 jugements dès qu'un tour atteint 90,
      comparatif N vs N−1 anti-régression (hors score, priorité au correcteur)
- [x] Passe « système de design » (2026-12-26) : jetons Tailwind 4 (`web/src/ui/tokens.css`),
      icônes SVG locales, composants communs `web/src/ui/` (réutilisables par le module 6),
      `docs/DESIGN-SYSTEM.md` ; viewport mobile du testeur fixé à 390×844
- [x] Cliquet (2026-12-26) : une correction n'est gardée que si elle bat le meilleur tour
      retenu sans régression majeure/bloquante (comparatif contre ce meilleur tour), sinon
      `git revert` et nouvelle tentative avec la raison du rejet (`ux/runs/MEILLEUR`)
- [ ] Itérations jusqu'à médiane ≥ 90. v1 : 50.9 → 80.4 ; v2 avant système de design :
      75.5 → 81.5 ; après : 77.2 → 85.3 ; avec cliquet : 85.3 → **87.7 retenu** → 84.5 rejeté
      (revert) → **89.4 retenu** (iter16), donc pas encore de confirmation par médiane.
      Reste (`ux/runs/2026-12-26-iter16/rapport.md`) : action principale dédoublée ou éloignée
      de la SPEC, barre « Enregistrer » qui masque le contenu, espacements/typo, onglets
      serrés sur mobile, libellés accessibles incomplets.
- [ ] Plus tard : en faire une étape `ux_check` des projets générés (via le
      relais preview) = premier évaluateur du module 4

### Étape 1 — Format de workflow (branche `v2/etape-1`, 2026-12-26)
Livrables dans `docs/v2/`.
- [x] Mini-étude LangGraph / Temporal / Dify-n8n / Inngest / Restate : `ETUDE.md`.
      Conclusion : pas de dépendance d'orchestration, moteur maison sur SQLite qui
      reprend le contrat d'Inngest et Restate ; Restate en repli si besoin.
- [x] Doc 2 pages : vision, modules, frontières, hors périmètre (`VISION.md`) ;
      contrat du format v0 (`WORKFLOW-FORMAT.md` + schéma, déplacé à l'étape 2 dans
      `v2/packages/workflow/schema/`) ;
      contrat des adaptateurs (`ADAPTERS.md`)
- [x] Exprimer le pipeline actuel de pj-gen dans ce format (preuve d'expressivité) :
      `pj-gen.workflow.yaml`, 6 workflows et 74 étapes, validé par `schema/validate.sh`
      (conteneur jetable). 14 lacunes sont
      listées dans `WORKFLOW-FORMAT.md` § Lacunes.
- [x] Décisions du user (2026-12-26) intégrées : borne atteinte = décision humaine
      (`bound`) ; conditions structurées (pas de CEL) ; builtins `core.*` + `write`/
      `commit` (37 → 19 handlers) ; contamination propagée ; `guarded` par défaut,
      `bypass` seulement en conteneur. 16 mutations rejetées.
- [x] Décision 4 révisée par le user (2026-12-27) : plus d'isolation réseau
      systématique. Une analyse de sécurité sans outil (`issue.security`,
      `project.spec_security`) lève la contamination quand le verdict est « sûr ».
      « Suspect » ou « malveillant » → blocage, commentaire unique, porte humaine ;
      « incertain » → porte humaine. Jamais de secret pour un run issu d'une issue.

### Étape 2 — Moteur (branche `v2/etape-2`, 2026-12-27)
Code dans `v2/` (monorepo npm workspaces, Node 22, TypeScript exécuté directement).
- [x] `v2/packages/workflow` : types, schéma, chargeur YAML, validateur réutilisable
      (16 mutations testées) ; prédicats de politique partagés avec le moteur
- [x] `v2/packages/engine` : rejeu déterministe sur checkpoints SQLite (`node:sqlite`,
      WAL) ; une étape réussie n'est jamais rejouée ; reprise à la première étape non
      terminée ; boucles bornées + porte « borne atteinte » ; portes durables avec
      délai ; budgets ; effets externes à clé d'idempotence + réconciliation après
      crash ; contamination et politiques revérifiées à l'exécution ; journal
      d'événements ; adaptateur faux déterministe ; registre de handlers ; builtins
      `core.*` sur services injectés
- [x] Preuve : `pj-gen.workflow.yaml` de bout en bout (flux projet par l'UI, flux issue
      en mode auto), `kill -9` en pleine étape (reprise de session, aucun effet
      externe doublé), bornes, portes, contamination refusée : 45 tests, conteneur
      jetable (`v2/run.sh npm test`). Doc : `v2/packages/engine/README.md`
- [ ] Hors périmètre : brancher pj-gen dessus (migration), vrais adaptateurs, UI

### Étape 3 — Adaptateur Claude (branche `v2/etape-3`, 2026-12-27)
- [x] `v2/packages/adapter-claude` (`claude-cli`), repris de claude-core : appel
      structuré (`--tools ''` + `--json-schema`, répertoire vide) et session agentique
      (stream-json, reprise/fork de session, annulation par groupe de processus)
- [x] Politique `guarded` = liste blanche + mode sans question + garde `PreToolUse` par
      appel d'outil ; `bypass` seulement dans un conteneur ; MCP strict ; environnement
      reconstruit, secrets seulement déclarés
- [x] Échecs classés (`rate_limit` + `resetAt`, `auth_required`, `session_not_found`,
      `overloaded`, `budget_exceeded`, `timeout`, `aborted`, `schema_invalid`), usage, coût
- [x] Le moteur passe l'espace de travail (`cwd`) aux appels de modèle
- [x] Tests avec un faux binaire `claude` (11 tests, aucun appel réel) ; essai réel
      opt-in `demo/essai-reel.sh` réussi le 2026-12-27 (Haiku, ~0,002 USD)
- [ ] Hors périmètre : profils isolés + registre d'usage, migration de pj-gen

### Étape 4 — Évaluateurs (branche `v2/etape-4`, 2026-12-27)
- [x] Garde en deux classes (une seule table, `guard-rules.mjs`) : maladresse → refus et
      compteur au journal ; geste suspect (ou plus de 5 maladresses) → arrêt immédiat de
      l'étape, porte humaine lever/abandonner, commentaire unique sur l'issue d'origine
- [x] Compte Claude configurable (`auth` : jeton `setup-token` ou profil) ; défaut =
      connexion de l'hôte
- [x] Contrat d'évaluateur (`EvalContext` → `{ verdict pass|fail|uncertain, score?,
      findings[], data }`), exécuté par le moteur : `impl` déclaré dans le bundle,
      appels de modèle par le moteur (sélection, politiques, journal, coût), mémoire
      entre runs ; routage : passer, échec → nouvelle tentative avec les constats
      réinjectés (bornée par `retry`), incertain → porte `accept / retry / reject`
- [x] `v2/packages/evaluators` : `command`, `request_check` (logique de pj-gen),
      `output_judge` (grille 0/0.5/1, score par code), `ux_judge` (boucle UX de pj-gen :
      testeur navigateur, juge sans le code, médiane de 3, comparatif, cliquet),
      `security_verdict` (utilisé par le flux issue et `spec_security`)
- [x] Tests : 79 au total (faux adaptateur, faux binaire, vraies commandes) ; essai réel
      opt-in `evaluators/demo/essai-reel.sh` : 1 appel Haiku, ~0,001 USD (2026-12-27)
- [ ] Hors périmètre : vraie boucle UX (quota), brancher `request_check`/`ux_judge` dans
      `pj-gen.workflow.yaml` (migration)

### Étape 5a — Migration du flux micro (branche `v2/etape-5`, 2026-12-27)
- [x] Plan par morceaux derrière un drapeau, comportement observable identique :
      `docs/v2/MIGRATION.md` (écarts connus, suite 5b–5e)
- [x] `PJGEN_ENGINE_V2=micro` : `build_micro` exécuté par le moteur (`server/src/v2/`),
      l'`Engine` historique garde le cycle de vie ; appels de modèle via
      `executeClaudeRun` (step_runs, journaux, quota inchangés)
- [x] Moteur : `halt()`/`stop()` (pause, annulation), services asynchrones, reprise de
      session après parcage ou pause, `RunRequest.context`
- [x] Workflow : `request_check` en évaluateur, `collect_requests`, `ux_judge` déclaré
- [x] Tests : 82 v2 + 7 de parité serveur (`server/test/v2micro.test.ts`) ; suite serveur
      342/344 (les 2 échecs préexistants d'`attribution.test.ts`) ; image d'essai
      `local/pj-gen:v2-essai` construite, tests et démarrage OK
- [x] 5b — en prod le 2026-12-27 (`PJGEN_ENGINE_V2=micro` dans `.env`, main dfee03cc déployé) ; à observer sur les prochaines micro-modifications

### Étape 6 — Atelier, première version (branche `v2/etape-6`, 2026-12-27)
Fait avant qwen + banc (demande du user) ; section « Atelier » de l'appli existante
(`web/src/pages/AtelierPage.tsx`, API `server/src/http/routes/atelier.ts`), pas une appli séparée.
- [x] Exécutions : liste des runs du moteur (tous projets), détail par étape imbriquée
      (foreach/boucles), essais, échecs, coût, journal du moteur ; rafraîchi tant que ça tourne
- [x] Décisions : portes ouvertes (workflow, borne, garde, verdict incertain) répondues depuis
      l'UI ; le projet attend en `paused_user` (plus d'arrêt du run, ancien écart 5c) et repart
      seul une fois la dernière porte répondue (`answer(..., { drive: false })` + re-file)
- [x] Workflow : schéma lisible de chaque workflow du bundle ; éditeur YAML avec vérification
      (schéma, validateur, handlers connus de pj-gen, `build_micro` obligatoire), activation
      (historique `<data>/v2/workflow/history/`), retour à la version d'origine ; une version
      modifiée devenue invalide → repli automatique sur l'origine
- [x] Garde : modifications refusées inter-origine (relais Aperçu) et tant que pj-gen est
      exposé sur le LAN (pas d'authentification)
- [x] Tests : 4 serveur (`atelier.test.ts`, dont porte ajoutée par édition → attente →
      réponse → reprise), parité 7/7, v2 82/82, web 80/80 ; captures desktop/mobile sur
      l'instance de simulation (`ux/app.sh up` active maintenant le moteur, `UX_ENGINE_V2`)
- [ ] Reste : éditeur visuel (glisser/déposer) au lieu du YAML, passage de la boucle UX
      à 90 %, suivi en direct par SSE au lieu du rafraîchissement

### Boucle UX des projets générés (branche `v2/ux-loop`, 2026-12-27)
Demande du user : « que des applis de qualité » — si l'appli sert une page web, la boucle UX tourne.
- [x] `build_full` (après le contrôle des demandes, avant la doc) : `ux_probe` lance l'appli comme
      l'Aperçu (`run_cmd`, `AppRunner`) ; une page HTML sur l'URL locale annoncée → boucle, sinon
      (CLI, API JSON, pas de `run_cmd`) rien. `ux_scenarios` tire les scénarios desktop/mobile de la
      SPEC ; `ux_rounds` (3 tours max) : appli relancée, `ux_judge` (testeur navigateur, juge sans le
      code, grille `ux/grille.md`, seuil 90, médiane de 3), `ux_settle` (rapport `docs/UX_REPORT.md`,
      cliquet : un tour qui régresse → `git revert` des corrections), `ux_fix` d'après les constats.
      Ne bloque jamais la construction. Réglage `ux_loop` (vrai par défaut).
- [x] Tests : 4 moteur (`ux-loop.test.ts` : correction, tour rejeté, 3 tours max, pas de page web,
      désactivé), 3 serveur (`v2ux.test.ts` : vraie appli HTML, API JSON, CLI, revert du cliquet)
- [ ] Ne tourne qu'une fois `build_full` migré (5e) ; il faudra alors passer le serveur MCP
      navigateur (politique `ux_browser`) aux sessions du pont

### Étapes suivantes
- [ ] Migration pj-gen — **décision du 2026-12-27** : le moteur utilisera le jeton
      Claude partagé de l'infra (`infra claude jeton`, `CLAUDE_CODE_OAUTH_TOKEN`), via
      l'option `auth` de l'adaptateur
- [ ] 3 qwen + 5 banc · [ ] 6 UI (suite, voir plus haut) · [ ] ARCHITECTURE.md à la fusion
- [ ] Monorepo, un paquet par module ; claude-core = base de l'adaptateur Claude
