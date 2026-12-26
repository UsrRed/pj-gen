# Boucle UX — pj-gen

Équivalent **headless et sans intervention** de la boucle « Claude in Chrome +
juge » utilisée sur immo-paper : une session `claude -p` pilote un vrai
Chromium via le serveur MCP Playwright (mêmes gestes que Claude in Chrome :
naviguer, lire l'arbre d'accessibilité, cliquer, saisir, capturer), un juge
séparé note sur une grille fixe, un correcteur corrige, on recommence.

## En une commande

```bash
ux/boucle.sh              # 1 tour : test desktop + mobile, jugement, score (aucune modif de code)
ux/boucle.sh --tours 3    # jusqu'à 3 tours avec corrections + commit entre les tours, arrêt à ≥ 90
ux/boucle.sh --juger ux/runs/2026-12-26-iter1     # rejuger les mêmes captures
ux/boucle.sh --corriger ux/runs/2026-12-26-iter3  # corriger d'après un rapport existant (+ check + commit)
```

Prérequis hôte : `docker`, `python3`, `claude` (connecté). Pas de node sur
l'hôte : tout ce qui est node tourne dans des conteneurs jetables.

## Pièces

| Fichier | Rôle |
|---|---|
| `app.sh` | instance jetable de pj-gen en simulation (`up`/`down`/`status`/`logs`/`check`) |
| `scenarios.md` | scénarios figés S1–S6 (desktop) et M1–M4 (mobile), en objectifs |
| `grille.md` | grille pondérée v1 : 27 critères observables, 6 axes, seuil 90 |
| `score.py` | calcule le score /100 depuis le JSON du juge (déterministe) + `rapport.md` |
| `prompts/` | consignes du testeur, du juge et du correcteur |
| `boucle.sh` | orchestration des tours |
| `runs/` | un dossier par tour + `HISTORIQUE.md` (scores successifs) |

### L'instance testée (`app.sh up`)

- Conteneur `pjgen-ux-app` (image `local/pj-gen:latest`, `docker run --rm`),
  réseau docker dédié `pjgen-ux`, port `127.0.0.1:4390`. **Jamais la prod** :
  ni `pj-gen-app-1`, ni le volume `pjgen-data` — les données vivent dans
  `/tmp/ux` du conteneur et disparaissent avec lui.
- Le code de l'**arbre de travail** est copié par-dessus `/app` (on garde les
  `node_modules` de l'image) et le front est reconstruit : on teste les
  modifications locales. Si une dépendance change, reconstruire l'image.
- `PJGEN_FAKE_CLI=1` : aucun appel claude réel. `PJGEN_FAKE_FAIL_ONCE=echec`
  fait échouer les 3 premières sessions outillées d'un projet dont le chemin
  contient « echec » (épuise les relances auto → projet en échec ; une relance
  manuelle réussit).
- Données semées par l'API : un cadrage en attente, un projet en attente de
  déploiement, un projet en échec (voir `scenarios.md`).

### Le navigateur headless

`mcr.microsoft.com/playwright/mcp` (Playwright MCP, Chromium headless, testé
en 0.0.88) lancé en stdio par la CLI — une config par profil, générée dans le
run :

```json
{"mcpServers":{"navigateur":{"command":"docker","args":["run","-i","--rm","--init",
  "--network","pjgen-ux","-v","<run>/captures:/out","mcr.microsoft.com/playwright/mcp:latest",
  "--isolated","--viewport-size","1440x900","--output-dir","/out","--allow-unrestricted-file-access"]}}}
```

Mobile : `--device "iPhone 13"` à la place de `--viewport-size`. Le
navigateur joint l'appli par `http://pjgen-ux-app:4390/` (même réseau docker).

Pour l'utiliser à la main dans une session interactive (exploration, debug) :
`ux/app.sh up`, puis `claude --mcp-config <fichier ci-dessus>` et demander
« ouvre http://pjgen-ux-app:4390/ et … ».

## Les trois rôles — et ce que chacun voit

| Rôle | Outils | Voit | Ne voit pas |
|---|---|---|---|
| Testeur | navigateur MCP uniquement (`--tools ""`) | l'appli | le code, la grille |
| Juge | `Read` uniquement, dossier temporaire hors dépôt | captures, journaux factuels du testeur, scénarios, grille | le code, CLAUDE.md, l'historique |
| Correcteur | `Read/Edit/Write/Glob/Grep` dans le dépôt | rapport du juge, code | — (pas de commit ni de serveur : la boucle s'en charge) |

Le testeur rapporte des **faits** (actions comptées, textes affichés,
hésitations), jamais d'avis : c'est le juge seul qui note. Le score n'est pas
calculé par le juge mais par `score.py` à partir de ses 27 notes 0/0.5/1 —
c'est ce qui le rend comparable d'un tour à l'autre.

Après chaque correction : `app.sh check` (typecheck + tests web en conteneur
jetable) ; si ça échoue, la boucle s'arrête sans commit. Sinon un commit
`fix(ux): …` est créé (local, jamais poussé).

## Règles de la boucle

- Plafond : **3 tours** (`--tours` > 3 refusé). Arrêt dès **score ≥ 90**.
- Scénarios et grille **figés** : les changer = nouvelle version (`grille v2`)
  notée dans `runs/HISTORIQUE.md`, et les scores d'avant ne sont plus comparables.
- Le correcteur n'a pas le droit de toucher à `ux/`.
- Archivage : `runs/<date>-iter<N>/` garde `journal-*.md`, `juge-sortie.md`,
  `rapport.md`, `score.json`, `commit` (versionnés) ; `captures/`, logs et
  configs générées sont ignorés par git (lourds/régénérables).

## Suite prévue

En faire une étape `ux_check` des projets générés (via le relais d'aperçu) :
premier évaluateur du module 4 du plan v2 (`docs/PLAN-V2.md`).
