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
- [ ] Navigateur headless pilotable par un agent comme Claude in Chrome, mais
      sans intervention humaine (piste : serveur MCP Playwright en headless)
- [ ] Lancer pj-gen en mode `dev:fake` / `start:fake` isolé (jamais la prod)
- [ ] Scénarios fixes : créer un projet, suivre la pipeline, répondre à un
      cadrage, débloquer un échec, lire un rapport, réglages
- [ ] Grille pondérée fixe (clarté, nb d'actions, feedback d'état, erreurs,
      cohérence, mobile) → score /100 reproductible
- [ ] Juge séparé du correcteur : ne voit que captures + scénario, pas le code
- [ ] Captures archivées par itération, nombre de tours plafonné
- [ ] Rapport initial (score de base) puis itérations de correction jusqu'à ≥ 90
- [ ] Plus tard : en faire une étape `ux_check` des projets générés (via le
      relais preview) = premier évaluateur du module 4

### Étape 1 — Format de workflow
- [ ] Doc 2 pages : vision, modules, contrat du format v0, contrat des adaptateurs
- [ ] Exprimer le pipeline actuel de pj-gen dans ce format (preuve d'expressivité)

### Étapes suivantes
- [ ] 2 Moteur (extrait de pj-gen) · [ ] 3 Adaptateur Claude (claude-core)
- [ ] 4 Évaluateurs · [ ] migration pj-gen · [ ] 3 qwen + 5 banc · [ ] 6 UI
- [ ] Monorepo, un paquet par module ; claude-core = base de l'adaptateur Claude
