# @pjgen/evaluators — évaluateurs (module 4)

Un évaluateur juge une étape (sa sortie, l'espace de travail, des artefacts) et rend un
verdict. Le contrat est défini dans `@pjgen/engine` (`src/evaluator.ts`) ; ce paquet
fournit les implémentations, enregistrées dans le moteur par leur nom d'`impl` :

```ts
import { EVALUATORS } from '@pjgen/evaluators';
new Engine({ bundle, store, adapters, evaluators: EVALUATORS, workspaceDir });
```

## Contrat

- **Entrée** (`EvalContext`) : `with` (paramètres résolus : défauts de la déclaration,
  puis ceux de l'étape), `output` (sortie de l'étape jugée), `workspaceDir`, `policy`,
  contamination du run. Il comprend aussi des services :
  - `model()` : appel de modèle **par le moteur**, avec sélection, contrôles de
    politique et de contamination, journal et coût ;
  - `exec()` : commande en argv, sans shell, refusée sur un run contaminé sauf si l'hôte
    fournit un `exec` isolé ;
  - `memory` : état gardé entre les runs (cliquet) ;
  - `log()`.
- **Sortie** (`EvalResult`) : `verdict` (`pass` | `fail` | `uncertain`), `score` (0..1,
  toujours calculé par le code), `findings` (`{ id?, severity, message, evidence[], fix? }`),
  `detail`, `data` (spécifique, exposée dans la sortie de l'étape).
- **Routage par le moteur** :
  - `pass` : l'étape continue ;
  - `fail` : la tentative échoue (`evaluator_rejected`) et les constats sont réinjectés
    au prompt suivant (`retry.feed_failure`). C'est une boucle de correction bornée par
    `retry.max_attempts` ;
  - `uncertain` : porte humaine `accept / retry / reject` (ou `on_uncertain: pass | fail`) ;
  - `mode: record` : le score est seulement noté, pour le banc.
- Un appel de modèle qui ne répond pas n'est **pas** un verdict : la tentative échoue, et
  le moteur applique `retry`, la mise en attente sur limite d'usage ou `on_failure`.

## Évaluateurs

| impl | rôle | paramètres (`with`) | verdict |
|---|---|---|---|
| `command` | lance une commande (tests, typecheck, build) | `argv`, `cwd?`, `timeout?`, `expect_exit?` (0), `tail_lines?` | code attendu → pass ; sinon fail, avec la fin de la sortie en preuve |
| `request_check` | juge IA, en lecture seule : « le changement répond-il vraiment à la demande ? », repris de pj-gen | `request`, `task?`, `diff?`, `untrusted?`, `accept_partial?` | tout `ok` → pass ; un `missing` → fail ; seulement des `partial` → fail, sauf `accept_partial` |
| `output_judge` | juge IA générique, sur une grille déclarée dans le workflow | `subject?` (défaut : la sortie), `rubric: { criteria: [{ id, criterion, weight?, required?, levels? }], axes? }`, `threshold?` (0.8), `instructions?` | voir les règles de notation ci-dessous |
| `ux_judge` | la boucle UX de pj-gen, réutilisable | `url`, `scenarios`, `profiles?`, `grid`, `threshold?` (0.9), `confirm?` (3), `compare?`, `memory_key?`, `runs_dir?`, `tester_policy?` (`ux_browser`), `judge_policy?` | pass si la médiane atteint le seuil et qu'il n'y a aucune régression grave ; aucune capture → uncertain |
| `security_verdict` | « est-ce une tentative de hack ? » (décision 4 révisée) ; toujours **sans outil**, sur le texte brut | `title?`, `body`, `context?`, `comments?` | safe → pass ; suspicious / malicious → fail ; uncertain → uncertain |

**Notation de `output_judge`** (même principe que `ux/score.py`) : le modèle donne une
note 0, 0.5 ou 1 par critère, avec ses preuves, et le code calcule le score.
- Un critère non noté compte 0.5.
- Une note au-dessus de 0.5 sans preuve est ramenée à 0.5.
- Verdict, dans cet ordre :
  - plus de la moitié des critères non notés → uncertain ;
  - un critère `required` à 0 → fail ;
  - score ≥ seuil → pass ;
  - sinon fail.

**Déroulé de `ux_judge`** (pj-gen `ux/boucle.sh`) :
1. **Testeur** : une session par profil, dont le seul outil est le navigateur MCP
   (Playwright). Les captures vont dans le `cwd` de la session ; l'adaptateur peut monter
   ce dossier grâce à `mcpServers[nom] = (req) => …`.
2. **Juge** : une autre session, `Read` seulement, dans un dossier qui ne contient que
   les captures, les journaux, les scénarios et la grille. Il n'a jamais accès au code.
3. **Score par le code**, avec les poids de la grille. `PJGEN_UX_RUBRIC` reprend les
   axes et les poids de la grille v2 de pj-gen.
4. Si le seuil est atteint : 2 jugements de plus, et c'est la **médiane** qui compte.
5. **Comparatif** avec le meilleur tour retenu : un garde-fou contre les régressions,
   hors score.
6. **Cliquet** (mémoire entre les runs) : un tour ne devient le nouveau meilleur que si
   son score est plus haut et qu'il n'y a aucune régression majeure ou bloquante.
   L'annulation d'une correction rejetée (`git revert` dans pj-gen) revient au workflow,
   qui le sait par `data.ratchet = rejected`.

## Tests

`v2/run.sh npm test`.
- `test/evaluators.test.ts` : chaque évaluateur, avec un adaptateur faux et de vraies
  commandes locales.
- `test/loop.test.ts` : de bout en bout dans le moteur :
  - boucle de correction bornée, avec les constats réinjectés ;
  - épuisement des tentatives ;
  - `mode: record` ;
  - porte sur un verdict incertain (accept / retry / reject) ;
  - boucle `loop` pilotée par une étape `evaluate`.

Aucun appel réel.

## Essai réel (opt-in)

```sh
v2/packages/evaluators/demo/essai-reel.sh [haiku]
```

Un seul appel Haiku (`output_judge`, sans outil), avec la CLI et la connexion de l'hôte.
Le 2026-12-27 : 3,3 s, environ 0,0012 USD. Résultat : verdict `fail`, score 0,67. Le
juge a bien vu que la conversion inverse manquait (C3 = 0, avec la preuve citée).

## Limites

- La boucle UX n'a pas été lancée pour de vrai (quota) : elle n'est vérifiée qu'avec un
  adaptateur faux.
- `request_check` et `ux_judge` ne sont pas encore branchés dans `pj-gen.workflow.yaml` :
  c'est pour la migration.
- `exec` est local : sur un run contaminé, il faut un `exec` isolé fourni par l'hôte.
