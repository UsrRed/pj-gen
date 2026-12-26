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

### Étape 1 — Format de workflow
- [ ] Doc 2 pages : vision, modules, contrat du format v0, contrat des adaptateurs
- [ ] Exprimer le pipeline actuel de pj-gen dans ce format (preuve d'expressivité)

### Étapes suivantes
- [ ] 2 Moteur (extrait de pj-gen) · [ ] 3 Adaptateur Claude (claude-core)
- [ ] 4 Évaluateurs · [ ] migration pj-gen · [ ] 3 qwen + 5 banc · [ ] 6 UI
- [ ] Monorepo, un paquet par module ; claude-core = base de l'adaptateur Claude
