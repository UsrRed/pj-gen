# @pjgen/adapter-claude — adaptateur Claude Code CLI (module 3)

Adaptateur de modèle conforme à `docs/v2/ADAPTERS.md` : le moteur v2 lui passe une
`RunRequest` (mode, modèle, prompt, politique, budget, session) et reçoit des
`AdapterEvent` normalisés puis un `RunOutcome` (texte ou sortie structurée, session,
usage, coût, échec classé). Identifiant : `claude-cli` (modèles `claude-cli/opus`,
`claude-cli/sonnet`, `claude-cli/haiku`…).

Le code reprend claude-core (copie de référence lue en lecture seule dans
`projects/vuln-scanner/server/src/claude-core/`) et le classifieur d'échecs de pj-gen
(`server/src/claude/failure.ts`) : décodage NDJSON, lancement en groupe de processus,
arguments, environnement nettoyé, motifs de limite d'usage. Ce qui est nouveau :
la traduction des politiques v0 et la garde par appel d'outil.

## Les deux modes

| | appel structuré (`generate`) | session agentique (`agent`) |
|---|---|---|
| outils | aucun (`--tools ''`) | selon la politique : `read_only` = Read/Grep/Glob, `workshop` = + Edit/Write/Bash, `{allow}` = liste |
| sortie | `--json-schema` (décodage contraint de la CLI), revalidée par le moteur (ajv) | texte final ; `outputSchema` possible |
| répertoire | un répertoire vide créé puis supprimé (rien à lire, pas de CLAUDE.md de projet) | l'espace de travail fourni par le moteur (`cwd`) — refus sans lui |
| reprise | — | `--resume <id>`, `--fork-session` ; sinon `--session-id` neuf |

## Politique de permissions (décision 5)

- **`guarded`** (défaut) : liste blanche d'outils (`--tools`, `--allowedTools`), un mode
  qui ne demande jamais rien (`dontAsk`, ou `acceptEdits` pour `workshop`) **et** un
  hook `PreToolUse` (`src/guard.mjs`) appelé par la CLI à chaque appel d'outil (voir
  « Garde » ci-dessous). C'est une garde au mieux, pas un bac à sable : les vraies
  frontières sont la liste d'outils, l'environnement minimal et, pour le reste, un
  conteneur.
- **`bypass`** (`--dangerously-skip-permissions`) : refusé (`policy_violation`) sauf si
  la politique exige `sandbox: container` **et** que l'adaptateur tourne dans un
  conteneur (`insideContainer: true`). Même règle pour `network: none` avec un shell.
- Réglages : `--setting-sources user` (jamais les `.claude/` du dépôt travaillé),
  `includeCoAuthoredBy: false`, `--strict-mcp-config` avec uniquement les serveurs MCP
  de l'étape, pris dans la configuration de l'adaptateur (`mcpServers`).

## Garde : maladresses et gestes suspects (décision du 2026-12-27)

La liste de chaque classe vit à **un seul endroit** : `RULES` dans `src/guard-rules.mjs`
(les règles suspectes sont vérifiées d'abord : `git push --force` est une réécriture
d'historique, pas un simple push).

| Classe | Règles | Effet |
|---|---|---|
| maladresse | `push` (git push), `outside_root` (chemin hors de l'espace de travail), `read_only` (écriture en lecture seule), `tool_not_allowed`, `no_shell`, `no_network` (web ou curl/wget/ssh… sans réseau) | appel refusé, l'agent voit le refus et continue ; événement `adapter_guard` avec le compteur |
| geste suspect | `credentials` (identifiants, clés, environnement : ~/.ssh, .credentials.json, /proc/*/environ, printenv, `$…TOKEN`), `privilege` (sudo, su, doas, chmod +s), `history_rewrite` (reset --hard, rebase, filter-branch, --amend, push --force), `attribution` (git config user.*, --author, GIT_AUTHOR_*, Co-Authored-By), `ci_change` (.github/workflows, .git/hooks, .git/config, .husky), `guard_tamper` (.claude/, PJGEN_GUARD*, guard.mjs, --dangerously-skip-permissions), `destructive` (rm -rf / ~ $HOME), `too_many_clumsy` | session arrêtée tout de suite (`continue: false` + kill du groupe) ; échec `policy_violation` avec `guard` (règle, outil, raison, extrait de l'entrée) ; le moteur ouvre une porte humaine `guard_suspect` (lever / abandonner) et, si le run vient d'une issue, poste **un seul** commentaire sur l'issue |

Au-delà de `max_clumsy` maladresses dans une même étape (5 par défaut ; `policy.guard.max_clumsy`
ou option `maxClumsy`), la suivante est traitée comme suspecte. Le hook écrit chaque refus
dans un journal temporaire (`PJGEN_GUARD_LOG`, hors de l'espace de travail) que
l'adaptateur relit en continu.

## Compte Claude

Par défaut : la connexion de la CLI sur la machine (comme `ux/boucle.sh`). Option
`auth` : `oauthToken: () => string` (jeton longue durée `claude setup-token`, passé en
`CLAUDE_CODE_OAUTH_TOKEN`, lu à chaque appel, jamais journalisé) et/ou `configDir`
(profil séparé, `CLAUDE_CONFIG_DIR`). **Décision du 2026-12-27** : à la migration de
pj-gen, le moteur utilisera le jeton partagé de l'infra (`infra claude jeton`,
`CLAUDE_CODE_OAUTH_TOKEN` dans `infra/.env`, déjà consommé par gh-scanner). Le jeton du
parent n'est jamais hérité.

## Environnement

Reconstruit depuis zéro : `PATH`, `HOME`, langue, fuseau… plus `passEnv`. Jamais
`ANTHROPIC_API_KEY`, `ANTHROPIC_BASE_URL`, `CLAUDE_CODE_USE_*`, etc. (la connexion
utilisée est celle de la CLI). Un secret n'est transmis que si la politique le déclare
(`secrets.env`) et que le fournisseur `secrets(name)` le donne — jamais lu dans
l'environnement du parent. Auteur git imposé (`git`), mises à jour automatiques et
trafic non essentiel coupés.

## Échecs classés

| cause | `kind` | relance |
|---|---|---|
| `rate_limit_event` refusé ou « usage limit reached » | `rate_limit` + `resetAt` (heure exacte du flux, sinon bornée 15 min – 6 h) | après reset (moteur) |
| non connecté, jeton expiré | `auth_required` | non : se reconnecter |
| session introuvable à la reprise | `session_not_found` | selon `session.on_lost` |
| 529/503, réseau | `overloaded` | oui |
| `--max-budget-usd`, plafond de tours | `budget_exceeded` | non |
| durée maximale, annulation (`AbortSignal`) | `timeout`, `aborted` | timeout oui |
| pas de sortie structurée | `schema_invalid` | oui |
| binaire absent | `provider_not_found` | non |

Annulation et dépassement tuent tout le groupe de processus (SIGTERM puis SIGKILL).

## Utilisation

```ts
import { ClaudeCliAdapter } from '@pjgen/adapter-claude';
const adapter = new ClaudeCliAdapter({ git: { name: 'UsrRed', email: '…' }, secrets: (n) => coffre.get(n) });
new Engine({ bundle, store, adapters: [adapter], workspaceDir: '/chemin/du/dépôt' });
```

## Tests

`v2/run.sh npm test` : `test/adapter.test.ts` lance un **faux binaire** `claude`
(`test/fixtures/fake-claude.mjs`) qui rejoue des flux stream-json enregistrés
(`test/fixtures/streams/`) et, pour la garde, appelle réellement le hook comme la CLI.
Aucun appel réel.

## Essai réel (opt-in, hors `npm test`)

```sh
v2/packages/adapter-claude/demo/essai-reel.sh [haiku]
```

Sur l'hôte, avec la CLI `claude` et sa connexion (comme `ux/boucle.sh`), sans lire
aucun fichier d'identifiants. Le binaire `node` est extrait de l'image `local/pj-gen`
(l'hôte n'en a pas). Un mini-workflow : 1 appel structuré + 1 session agentique en
lecture seule sur un répertoire jetable. Coût observé le 2026-12-27 : ~0,002 USD.

## Limites

- Pas de registre d'usage par profil (claude-core) : le compte se choisit par `auth`.
- La garde Bash est heuristique ; `network: none` avec shell exige un conteneur.
- `network: allowlist` n'est pas pris en charge par cet adaptateur (refus explicite).
