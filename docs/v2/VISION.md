# Vision v2 — orchestrateur modulaire

Complète `docs/PLAN-V2.md` (le *quoi* et l'*ordre*). Ce document fixe le *pourquoi*,
les frontières entre modules et ce qui est hors périmètre. Les contrats détaillés
sont dans `WORKFLOW-FORMAT.md` (module 1) et `ADAPTERS.md` (module 3).

## Le problème

pj-gen marche, mais sa logique vit dans du code : l'ordre des 13 étapes
(`PIPELINE_ORDER`), les boucles de correction (`REQUEST_CHECK_FIX_ROUNDS`,
`featureFixRounds`), le choix des modèles (`DEFAULT_STEP_MODELS`, profils de
gabarit), les gates (déploiement, validation de SPEC) et le flux piloté par les
issues (`issuePoller.ts`, une machine à états implicite de 11 décisions). Pour
changer une étape, essayer un autre modèle sur une seule étape ou ajouter un
évaluateur, il faut modifier `steps.ts` (~1200 lignes) et redéployer. Et tout est
câblé sur un seul fournisseur : le CLI Claude Code.

## La cible

**Un workflow est une donnée.** C'est un fichier YAML versionné qui déclare des
étapes, leurs entrées et sorties typées, les transitions, les boucles bornées, les
gates humains, les budgets, la politique d'outils et de sandbox, et, pour chaque
étape, les **capacités exigées** et le **modèle préféré avec son repli**. Un moteur
générique exécute ce fichier avec un état durable. Les adaptateurs de modèles
traduisent une étape en appel réel (CLI Claude, API Anthropic, API compatible
OpenAI). Les évaluateurs jugent les sorties. Le banc rejoue des cas réels pour
décider, preuve à l'appui, quel modèle a le droit de tenir quelle étape.

Principe : **la décision de faire tourner une étape sur un modèle local se prend
sur des mesures, pas sur une intuition.** Le format rend cette décision explicite
(`model.eligibility: bench`) et la borne (capacités exigées). Le banc fournit la
preuve.

## Modules et frontières

```
           ┌──────────────────────────────── 6 UI (éditeur, suivi live, gates)
           │
 1 Format ─┼─▶ 2 Moteur ──▶ 3 Adaptateurs ──▶ Claude CLI (claude-core) / API Anthropic / OpenAI-compat
 (YAML +   │   (SQLite,        ▲   │
  schéma)  │    reprises,      │   └── événements normalisés, usage, échecs classés
           │    gates,         │
           │    budgets)  4 Évaluateurs ◀── 5 Banc (rejoue des cas, note, publie l'éligibilité)
           │                   ▲
           └── 0 Boucle UX ────┘ (premier évaluateur : ux_check)
```

| Module | Possède | Ne possède pas | Dépend de |
|---|---|---|---|
| 1 Format | schéma JSON du fichier, validation structurelle et sémantique (références, bornes), versionnement du format | l'exécution, les prompts eux-mêmes (référencés par chemin) | rien |
| 2 Moteur | état durable des exécutions (SQLite), ordonnancement, reprise à la première étape non terminée, gates, budgets, boucles, `foreach`, worktrees, verrous, files d'attente | le dialogue avec un modèle, l'interprétation d'un verdict métier | 1, interface de 3, interface de 4 |
| 3 Adaptateurs | un appel modèle : session agentique ou appel structuré, flux d'événements normalisés, capacités déclarées, classification des échecs, usage et coût, annulation | la politique de reprise (le moteur décide), le choix du modèle (le moteur l'applique depuis le format et le banc) | claude-core pour Claude CLI |
| 4 Évaluateurs | verdicts reproductibles (tests, `request_check`, `feature_check`, juge UX, juge de sortie, validation de schéma) au format commun `{ verdict, score?, items[] }` | la correction (c'est une étape du workflow) | 3 pour les juges à base de modèle |
| 5 Banc | jeux de cas extraits des exécutions réelles, rejeu par modèle, notes, registre d'éligibilité `(étape, modèle) → admis/refusé + preuves` | la prod | 2, 3, 4 |
| 6 UI | édition du YAML (vue, pas source de vérité), suivi live, réponse aux gates | la logique | API du moteur |

Règles de frontière :
- **Le format ne contient ni secret ni adresse.** Il nomme des modèles par alias
  (`@strong`, `@local-judge`). La *liaison* alias → fournisseur, point d'accès et
  identifiants est faite par la configuration de déploiement du moteur. Un même
  workflow tourne ainsi sur Red, sur un poste de dev ou dans le banc.
- **Le moteur ne connaît aucun fournisseur.** Il parle à l'interface d'adaptateur
  (`ADAPTERS.md`). Les limites d'usage, l'authentification et la surcharge arrivent
  sous forme d'échecs classés, et le moteur applique la même politique quel que soit
  le fournisseur (sommeil jusqu'à `resetAt`, pause globale sur `auth_required`…).
- **Les effets de bord sont des étapes nommées** (`kind: command` avec
  `effects: external`) : push, commentaire GitHub, déploiement. Jamais un détail
  caché dans une étape de modèle.
- **Le texte venant de l'extérieur est une donnée non fiable** (corps d'issue,
  commentaires, pièces jointes). Le format le marque (`trust: untrusted`) et le
  moteur ne le passe qu'aux étapes qui le déclarent en entrée, avec la politique
  d'outils déclarée. C'est le modèle actuel de pj-gen (filtre de sécurité isolé,
  `request_check` en lecture seule), rendu vérifiable.

## Migration : pj-gen premier client

Critère de sortie de chaque étape du plan : pj-gen tourne dessus en prod.
1. **Étape 1 (ce dossier)** : format v0, plus `pj-gen.workflow.yaml` qui exprime le
   pipeline actuel. C'est la preuve d'expressivité, sans rien changer au code.
2. **Moteur** extrait de pj-gen (`Engine`, `Scheduler`, `stepRunner`, `taskBatch`,
   `worktree`) et branché pour lire le YAML. Les fonctions d'étape de `steps.ts`
   deviennent des *handlers* nommés (`handler: pjgen.architecture.apply`) le temps
   de la transition, puis sont absorbées par des étapes génériques.
3. **Adaptateur Claude = claude-core.** Il est déjà conçu pour : runner stream-json,
   profils et HOME isolés, file SQLite et pool, classification des échecs, usage sur
   la fenêtre de 5 h, auth par profil, politiques d'outils `noTools`, `readOnly` et
   `workshop`. Emplacement constaté le 2026-12-26 : projet généré `claude-core` dans
   le volume `pj-gen_pjgen-workspace` (`/root/pj-workspace/claude-core`), paquet
   `@usrred/claude-core` 0.1.0. Pas de dépôt GitHub `UsrRed/claude-core` à ce jour.
   Une copie de référence partielle existe aussi dans
   `projects/vuln-scanner/server/src/claude-core/`.
4. Évaluateurs, puis migration complète, puis qwen et le banc, puis l'UI.

## Hors périmètre (assumé)

- **Pas de plateforme généraliste** façon Dify ou n8n : pas de catalogue de
  connecteurs, pas de multi-tenant, pas de marketplace. Le format exprime des
  workflows *d'ingénierie logicielle pilotée par IA*, et pj-gen d'abord.
- **Pas de langage de programmation dans le YAML.** Pas de script inline, pas de
  `eval`. Les conditions sont des expressions structurées et bornées. Tout calcul
  non trivial est un handler en TypeScript, nommé et testé.
- **Pas d'exécution distribuée.** Un hôte, une base SQLite, un moteur. Restate est
  le repli identifié si cela change un jour (voir `ETUDE.md`).
- **Pas d'éditeur visuel comme source de vérité** : le YAML fait foi, l'UI en est
  une vue.
- **Pas de promesse que les modèles locaux tiennent l'agentique long multi-outils.**
  Le format permet de l'essayer, le banc tranche, et par défaut ces étapes restent
  sur Claude.
- **Pas de rétro-compatibilité à tout prix** pendant la v0 : `format` passe en
  `v1` dès que le moteur exécute réellement pj-gen ; d'ici là, le schéma peut casser.
