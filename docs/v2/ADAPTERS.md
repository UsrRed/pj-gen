# Adaptateurs de modèles (module 3) — contrat v0

Une seule interface entre le moteur et un fournisseur de modèles. Le moteur ne
connaît que ce contrat ; il choisit le modèle (format + banc), applique la
politique de reprise, et laisse l'adaptateur parler au fournisseur. Faits sur les
fournisseurs vérifiés le 2026-12-26 (documentation officielle, et sources de
claude-core).

## Deux modes, pas un

| Mode | Étape du format | Ce que fait l'adaptateur | Exemples pj-gen |
|---|---|---|---|
| **appel structuré** (`structured`) | `generate`, juges | un tour (ou quelques tours bornés d'outils en lecture), sortie JSON **validée contre le schéma** ; re-tentative locale si invalide | architecture, task_breakdown, filtre de sécurité, micro-qualification |
| **session agentique** (`agentic`) | `agent` | boucle multi-tours avec outils, dans un répertoire et sous une politique d'outils ; reprise de session | scaffold, implement_task, deploy |

Pourquoi séparer : ce ne sont pas les mêmes garanties ni les mêmes fournisseurs
crédibles. Un modèle local sait souvent tenir le premier mode et rarement le second
(voir § Limites). Le banc note chaque mode séparément.

## Interface (TypeScript)

```ts
export type AdapterId = string;                       // instance configurée : 'claude-cli', 'anthropic', 'openai-compat-ollama'…

export interface Capabilities {
  modes: ('structured' | 'agentic')[];
  tools: boolean;                // pilote des appels d'outils
  jsonStrict: boolean;           // décodage contraint par schéma (pas seulement « mode JSON »)
  vision: boolean;
  web: boolean;                  // outils de recherche/lecture web disponibles
  maxContextTokens: number;      // contexte EFFECTIF configuré (pas le maximum théorique du modèle)
  agentic: 'none' | 'short' | 'long';
  sessionResume: boolean;
  policies: ('none' | 'read_only' | 'workshop')[];   // politiques qu'il sait FAIRE RESPECTER
  costModel: 'per_token' | 'subscription_window' | 'free_local';
}

export interface ModelAdapter {
  readonly id: AdapterId;
  capabilities(model: string): Promise<Capabilities>;  // sondé (version CLI, /api/show…), mis en cache
  run(req: RunRequest, sink: (e: AdapterEvent) => void, signal: AbortSignal): Promise<RunOutcome>;
}

export interface RunRequest {
  mode: 'structured' | 'agentic';
  model: string;                       // concret, déjà choisi par le moteur
  stepId: string; runId: string;       // traçabilité, banc
  system?: string; prompt: string;     // le prompt passe en stdin/corps, JAMAIS en argv
  outputSchema?: object;               // obligatoire en mode structured
  policy: ResolvedPolicy;              // tools, fs.root, network, mcp, permissions, sandbox, env (noms → valeurs injectées par le moteur)
  cwd?: string;                        // agentic : workspace ou worktree
  session?: { resumeId?: string; fork?: boolean };
  budget: { maxTurns?: number; maxTokens?: number; maxCostUsd?: number; timeoutMs: number };
  schemaRetries?: number;              // défaut 2 (comme claude-core)
}

export type AdapterEvent =             // flux NORMALISÉ, identique pour tous les fournisseurs
  | { type: 'init'; sessionId: string | null; model: string; tools: string[] }
  | { type: 'text'; text: string }
  | { type: 'tool_use'; id: string; name: string; input: unknown }
  | { type: 'tool_result'; toolUseId: string; isError: boolean; content: string }   // tronqué, expurgé
  | { type: 'usage'; usage: Usage }
  | { type: 'limit'; status: 'allowed' | 'warning' | 'rejected'; resetAt: number | null; window?: string }
  | { type: 'log'; level: 'debug' | 'info' | 'warn'; message: string };            // expurgé

export interface Usage { input: number; output: number; cacheRead: number; cacheCreation: number }

export interface RunOutcome {
  ok: boolean;
  text: string;
  structured?: unknown;                // présent et VALIDE si outputSchema
  sessionId: string | null;
  usage: Usage;
  costUsd: number | null;              // null si inconnu (local) ; jamais inventé
  turns: number; durationMs: number; attempts: number;
  failure?: Failure;
}

export interface Failure {
  kind: 'rate_limit' | 'auth_required' | 'session_not_found' | 'overloaded' | 'budget_exceeded'
      | 'policy_violation' | 'timeout' | 'aborted' | 'schema_invalid' | 'output_limit'
      | 'provider_not_found' | 'app_error';
  message: string;                     // expurgé
  resetAt?: number;                    // rate_limit : heure de reprise (epoch ms)
  retryable: boolean;                  // avis de l'adaptateur ; le moteur décide
  detail?: string;                     // expurgé
}
```

Règles :
- **`run()` ne lève jamais pour un échec de fournisseur.** Il renvoie `failure`.
  Il lève seulement pour une requête invalide (bug de l'appelant). C'est le contrat
  de claude-core.
- **Annulation** : `signal` arrête la session (processus : SIGTERM au groupe, puis
  SIGKILL après un délai de grâce ; HTTP : abandon de la requête) et renvoie
  `failure.kind = 'aborted'`.
- **Expurgation à la source** : tout `message`, `detail`, `log` ou `tool_result`
  passe par le filtre de secrets avant de sortir de l'adaptateur. Les valeurs de
  `policy.env` ne sont jamais journalisées.
- **Pas de retry caché** au-delà des re-tentatives de schéma (`schemaRetries`) et
  d'une reprise sur `session_not_found` (`fallbackFreshSession`). Le reste est
  décidé par le moteur, sur la base de `failure.kind`, pour que le banc voie les
  vrais taux d'échec.
- **Une politique que l'adaptateur ne sait pas faire respecter est refusée** :
  `policy_violation` avant tout appel, jamais un « au mieux ».

## Correspondance par fournisseur

| Contrat | Claude Code CLI (via **claude-core**) | API Anthropic (Messages) | API compatible OpenAI (Ollama, vLLM) |
|---|---|---|---|
| modes | structured + agentic | structured ; agentic seulement si l'adaptateur exécute lui-même les outils (boucle maison, outils = ceux du moteur) | structured ; agentic `short` au mieux (boucle maison) |
| lancement | `claude -p`, prompt sur stdin, `--output-format stream-json --verbose`, environnement reconstruit depuis zéro, HOME = profil isolé | `POST /v1/messages`, `stream: true` | `POST /v1/chat/completions`, `stream: true`, `stream_options.include_usage` |
| sortie structurée | `outputSchema` validé par claude-core (ajv) avec `schemaRetries` ; pj-gen passe aussi `--json-schema` au CLI quand la version le permet (`caps.hasJsonSchema`) | `output_config.format: { type: json_schema, schema }` (décodage contraint), outils `strict: true` | `response_format: { type: json_schema }` ; Ollama : champ `format` avec un schéma ; vLLM : `structured_outputs`. **Toujours revalider côté adaptateur.** |
| outils / politique | `ToolPolicy` claude-core : `noTools`, `readOnly(root)` (garde qui vérifie chaque `tool_use` → `policy_violation`), `workshop(workspace)` ; `--allowed/--disallowed`, `--permission-mode`, `--strict-mcp-config` + `--mcp-config` en allowlist | outils déclarés par l'adaptateur ; exécution côté moteur, donc politique appliquée par nous | `tools` + `tool_calls` ; exécution côté moteur ; parallélisme d'appels selon le modèle (`parallel_tool_calls` chez vLLM) |
| session | `--resume <id>`, `--fork-session` | sans état : l'adaptateur rejoue l'historique (il stocke les messages) | idem |
| événements | `RunEvent` claude-core (`init/text/tool_use/tool_result/usage/rate_limit/result`) → `AdapterEvent`, 1 pour 1 | `message_start`, `content_block_*`, `message_delta` (stop_reason, usage) | deltas `choices[].delta`, `finish_reason`, `usage` final |
| usage / coût | `usage` + `costUsd` du `result` ; fenêtre de 5 h et réserve suivies par le registre d'usage de claude-core → `costModel: subscription_window` | tokens du `usage` × tarif configuré (pas de coût inventé) | tokens si fournis ; `costUsd: null`, `costModel: free_local` |
| `rate_limit` | `rate_limit_event` du flux (heure de reset exacte) ou motifs de texte → `resetAt` | HTTP 429 `rate_limit_error`, `retry-after` ; le code `enforced_spend_limit_reached` (plafond de dépense, sans `retry-after`) → `budget_exceeded`, pas `rate_limit` | 429 éventuel (proxy) ; rare en local |
| `overloaded` | 529/503/réseau (classifieur claude-core) | 529 `overloaded_error`, 5xx (suivre `x-should-retry`) | 503, connexion refusée, OOM du serveur |
| `auth_required` | `claude auth status` / motifs → pause du profil | 401 `authentication_error` | 401 si une clé est exigée |
| `output_limit` | `maxOutputBytes` claude-core | `stop_reason: max_tokens` | `finish_reason: length` |
| `timeout` / `budget_exceeded` | `--max-turns`, `--max-budget-usd`, minuterie de claude-core | minuterie de l'adaptateur, plafond de tours de sa boucle | idem |
| `provider_not_found` | `cli_not_found` (binaire absent) | 404 `not_found_error` sur le modèle | modèle non tiré (`ollama pull`), serveur arrêté |
| capacités sondées | `--version` + `--help` (claude-core `capabilities/probe`) : flags présents | table statique par modèle (révisée à la main) | `/api/show` (Ollama) : contexte, outils, vision ; sinon configuration |

**claude-core est l'adaptateur `claude-cli`** : il a déjà le runner stream-json, les
profils et HOME isolés, l'environnement en liste blanche, les politiques d'outils
et leur garde, la classification des échecs, la file SQLite et le pool, et le
registre d'usage. L'adaptateur est une fine couche `RunRequest → RunOptions`
(`policy`, `outputSchema`, `resume`, `forkSession`, `maxTurns`, `maxBudgetUsd`,
`timeoutMs`, `signal`, `onEvent`) et `RunResult → RunOutcome`. Correspondance des
types d'échec : `cli_not_found → provider_not_found`, les autres à l'identique.

Écarts à résoudre au module 3 (constatés en lisant les deux codes) :
- **Dette (décision du 2026-12-26)** : pj-gen lance aujourd'hui **toutes** ses
  sessions outillées en `bypass` (`--dangerously-skip-permissions`) dans son propre
  conteneur, partagé avec le réseau et les identifiants `gh`. Le contrat v0 met la
  garde claude-core par défaut et ne permet `bypass` qu'avec `sandbox: container`
  (conteneur jetable par session). Dans `pj-gen.workflow.yaml`, `workshop` est
  donc déjà en `guarded` / `host_user`. À corriger lors de la migration ; ce n'est
  pas encore le comportement réel.
- pj-gen lance le CLI avec `--dangerously-skip-permissions` pour ses étapes
  outillées. claude-core passe par `--permission-mode` et la politique `workshop`
  (`acceptEdits`, Bash permis). Il faut vérifier que `workshop` couvre ce dont les
  étapes pj-gen ont besoin, sinon ajouter une politique `bypass` explicite **liée à
  `sandbox: container`**.
  Même une liste nommée (`request_check` : `Read, Grep, Glob`) est lancée avec
  `--dangerously-skip-permissions` (`claude/sessionArgs.ts`) : la lecture seule n'y
  est garantie que par la liste d'outils. La garde `readOnly(root)` de claude-core,
  qui vérifie chaque `tool_use` contre la racine, est strictement meilleure et
  devient la règle pour `tools: read_only`.
- pj-gen classe `resume_lost` et `usage_limit` ; claude-core dit
  `session_not_found` et `rate_limit`. Le contrat retient les noms de claude-core.
- pj-gen a aussi sa propre file (Scheduler + SessionPool). À terme la file de
  claude-core (ou celle du moteur) doit être la seule, pour qu'il n'y ait pas deux
  comptabilités de quota.

## Limites connues des modèles locaux, et comment le format les contient

Constat de départ (`PLAN-V2.md`) : un modèle local tient bien *classer, résumer,
extraire, juger sur grille*, avec une sortie JSON contrainte et peu d'outils. Il ne
tient pas l'agentique long multi-outils de Claude.

| Limite | Effet observé ou attendu | Garde-fou dans le format / le moteur |
|---|---|---|
| **contexte effectif réduit** : Ollama fixe par défaut le contexte selon la VRAM (4k sous 24 Gio, 32k de 24 à 48 Gio, 256k au-delà) et recommande ≥ 64k pour agents et outils de code | prompt tronqué en silence, SPEC/INTERFACES coupées | `requires.min_context_tokens` comparé à `Capabilities.maxContextTokens` **configuré** ; `max_chars` sur les entrées ; refus avant appel |
| **agentique long** : dérive après une dizaine de tours, appels d'outils mal formés, boucles, auto-correction faible | tâches à moitié faites, commits vides | `requires.agentic: long` sur `scaffold`, `implement_task`, `polish`, `review_fix`, `deploy`… : un adaptateur qui déclare `short` est **exclu d'office** ; évaluateurs bloquants (`new_commit`, `verify_stack`) |
| **JSON** : « mode JSON » ≠ schéma respecté ; champs manquants, énumérations hors liste | sorties invalides | `requires.json_strict` ; validation systématique par l'adaptateur + `schemaRetries` ; `schema_invalid` compté par le banc |
| **outils parallèles et noms d'outils** : comportement variable selon le modèle et le gabarit de chat | appels perdus ou dupliqués | modèles locaux limités aux politiques `none` / `read_only` tant que le banc n'a pas prouvé mieux |
| **injection** : plus sensibles aux consignes cachées dans les données | fuite de consigne dans un verdict | entrées `untrusted` → étapes sans outil ou en lecture seule (contrôlé par le validateur) ; sortie contrainte par schéma, sans texte libre exécutable |
| **pas de coût, mais du temps** : latence et occupation GPU | file bloquée | `budget.max_duration` ; `costModel: free_local` ne dispense pas du budget temps |

**Règle d'admission** : une étape n'accepte un modèle local que si
1. elle déclare `model.eligibility: bench` ;
2. les capacités du modèle couvrent `requires` (contrôlé avant l'appel) ;
3. le banc (module 5) a rejoué N cas réels de **cette** étape sur ce modèle et sur
   la référence Claude, et le registre `(stepId, adapter/model)` dit « admis ».
   Le seuil est fixé par étape (par exemple, filtre de sécurité : zéro faux négatif
   sur le jeu d'attaques, ≥ 95 % d'accord avec Claude sur le reste).

Sinon, le candidat est sauté et le repli Claude s'applique. Le comportement par
défaut reste donc celui d'aujourd'hui. Dans `pj-gen.workflow.yaml`, une seule
étape est candidate (`issue.security`, `@local_small` puis `@opus`). `docs` est
marquée `bench` mais n'a que des candidats Claude (Haiku puis Sonnet).

Implémentation Claude (étape 3, `v2/packages/adapter-claude`) : la garde par appel
d'outil est un hook `PreToolUse` qui **refuse l'appel** (la session continue et voit le
refus) au lieu de faire échouer l'étape ; `--json-schema` est utilisé, la revalidation
ajv est faite par le moteur ; la session agentique reçoit l'espace de travail en `cwd`
(`EngineOptions.workspaceDir`, sinon `services.workspace.root`).

Compte Claude (**décision du 2026-12-27**) : par défaut la connexion de la CLI de
l'hôte ; option `auth` (jeton `setup-token` en `CLAUDE_CODE_OAUTH_TOKEN`, ou profil
`CLAUDE_CONFIG_DIR`). À la migration de pj-gen : le jeton partagé de l'infra
(`infra claude jeton`).

Garde (même date) : deux classes dans une seule table (`adapter-claude/src/guard-rules.mjs`).
Une **maladresse** est refusée et la session continue (événement `guard`, avec le
compteur) ; un **geste suspect** arrête la session : `Failure.guard` = `GuardReport`
(`class`, `rule`, `tool`, `reason`, `input`, `clumsy`), que le moteur transforme en porte
humaine. Nouveau type d'événement : `{ type: 'guard', class, rule, tool, reason, count }`.

## Ce que l'adaptateur ne fait pas

- Il ne choisit pas le modèle (c'est le moteur : format + banc).
- Il ne décide ni du sommeil, ni de la pause, ni des retries métier.
- Il ne garde pas d'état d'exécution du workflow : seulement, pour les API sans
  état, l'historique de session nécessaire à `resume`, stocké par le moteur.
- Il n'écrit rien dans le dépôt de travail en dehors de ce que la politique
  d'outils permet à la session.
