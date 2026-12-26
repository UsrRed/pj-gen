#!/usr/bin/env bash
# Boucle UX de pj-gen : testeur (navigateur headless via MCP Playwright) →
# juge séparé (captures + scénarios + grille, jamais le code) → score →
# correcteur (optionnel) → on recommence, jusqu'au seuil ou au plafond de tours.
#
#   ux/boucle.sh                 un tour : test + jugement (aucune modification de code)
#   ux/boucle.sh --tours 3       jusqu'à 3 tours, corrections entre les tours
#   ux/boucle.sh --juger <run>   rejuge un run existant (mêmes captures)
#   ux/boucle.sh --corriger <run> applique le correcteur au rapport d'un run existant
#
# Variables : UX_SEUIL (90), UX_CORRECTIONS (5 problèmes par tour),
#             UX_MODELE (modèle claude, défaut : celui de la CLI).
# Chaque tour écrit ux/runs/<date>-iter<N>/ (captures, journaux, rapport, score).
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$(cd "$HERE/.." && pwd)"
SEUIL="${UX_SEUIL:-90}"
NCORR="${UX_CORRECTIONS:-5}"
TOURS=1
REJUGER=""
CORRIGER=""
MCP_IMAGE=mcr.microsoft.com/playwright/mcp:latest
MODELE=(); if [ -n "${UX_MODELE:-}" ]; then MODELE=(--model "$UX_MODELE"); fi

while [ $# -gt 0 ]; do
  case "$1" in
    --tours) TOURS="$2"; shift 2 ;;
    --juger) REJUGER="$2"; shift 2 ;;
    --corriger) CORRIGER="$2"; shift 2 ;;
    *) sed -n '2,14p' "$0"; exit 2 ;;
  esac
done
[ "$TOURS" -le 3 ] || { echo "plafond : 3 tours" >&2; exit 2; }

gabarit() { # gabarit FICHIER CLE=VALEUR... (substitution {{CLE}}, valeurs multi-lignes OK)
  python3 - "$@" <<'PY'
import sys
t = open(sys.argv[1]).read()
for kv in sys.argv[2:]:
    k, v = kv.split("=", 1)
    t = t.replace("{{" + k + "}}", v)
sys.stdout.write(t)
PY
}

mcp_config() { # mcp_config PROFIL DOSSIER_CAPTURES -> JSON
  local opts
  if [ "$1" = mobile ]; then opts='"--device","iPhone 13"'; else opts='"--viewport-size","1440x900"'; fi
  cat <<EOF
{"mcpServers":{"navigateur":{"command":"docker","args":["run","-i","--rm","--init",
 "--network","pjgen-ux","-v","$2:/out","$MCP_IMAGE",
 "--isolated",$opts,"--output-dir","/out","--allow-unrestricted-file-access"]}}}
EOF
}

tester() { # tester RUN PROFIL
  local run=$1 profil=$2
  echo "  testeur ($profil)…"
  "$HERE/app.sh" down >/dev/null 2>&1 || true
  "$HERE/app.sh" up >"$run/app-$profil.log" 2>&1 || { cat "$run/app-$profil.log"; exit 1; }
  mcp_config "$profil" "$run/captures" >"$run/mcp-$profil.json"
  local scen
  scen=$(python3 - "$HERE/scenarios.md" "$profil" <<'PY'
import sys, re
t = open(sys.argv[1]).read()
head, rest = t.split("## Profil desktop", 1)
desk, mob = rest.split("## Profil mobile", 1)
print(head + ("## Profil desktop" + desk if sys.argv[2] == "desktop" else "## Profil mobile" + mob))
PY
)
  gabarit "$HERE/prompts/testeur.md" URL=http://pjgen-ux-app:4390/ PROFIL="$profil" SCENARIOS="$scen" \
    >"$run/prompt-testeur-$profil.md"
  # Session sans aucun outil local : seulement le navigateur MCP.
  (cd "$run" && claude -p "$(cat "$run/prompt-testeur-$profil.md")" "${MODELE[@]}" \
      --mcp-config "$run/mcp-$profil.json" --strict-mcp-config \
      --tools "" --allowedTools "mcp__navigateur" \
      >"$run/journal-$profil.md" 2>"$run/testeur-$profil.err") || echo "  ! testeur $profil : code $?" >&2
  "$HERE/app.sh" down >/dev/null 2>&1 || true
}

juger() { # juger RUN -> score
  local run=$1 j
  echo "  juge…" >&2
  # Hors du dépôt : sinon la CLI remonterait jusqu'au CLAUDE.md du projet.
  j=$(mktemp -d "${TMPDIR:-/tmp}/pjgen-ux-juge.XXXXXX")
  # Le juge travaille dans un dossier qui ne contient QUE captures + journaux +
  # scénarios + grille ; seul l'outil Read lui est donné, et en mode -p toute
  # lecture hors de son dossier exigerait une permission qu'il n'a pas.
  cp -r "$run/captures" "$j/captures"
  cp "$run"/journal-*.md "$j/" 2>/dev/null || true
  cp "$HERE/scenarios.md" "$HERE/grille.md" "$j/"
  (cd "$j" && claude -p "$(cat "$HERE/prompts/juge.md")" "${MODELE[@]}" \
      --strict-mcp-config --tools "Read" --allowedTools "Read" \
      >"$run/juge-sortie.md" 2>"$run/juge.err") || echo "  ! juge : code $?" >&2
  rm -rf "$j"
  python3 "$HERE/score.py" "$run/juge-sortie.md" "$run"
}

corriger() { # corriger RUN
  local run=$1
  echo "  correcteur…"
  gabarit "$HERE/prompts/correcteur.md" N="$NCORR" RAPPORT="$(cat "$run/rapport.md")" >"$run/prompt-correcteur.md"
  (cd "$SRC" && claude -p "$(cat "$run/prompt-correcteur.md")" "${MODELE[@]}" \
      --strict-mcp-config --tools "Read,Edit,Write,Glob,Grep" --permission-mode acceptEdits \
      >"$run/correcteur.md" 2>"$run/correcteur.err") || echo "  ! correcteur : code $?" >&2
  "$HERE/app.sh" check >"$run/check.log" 2>&1 || { echo "  ! typecheck/tests KO après correction — voir $run/check.log" >&2; return 1; }
  if ! git -C "$SRC" diff --quiet -- web server shared; then
    git -C "$SRC" add -- web server shared
    git -C "$SRC" commit -q -m "fix(ux): address UX judge findings ($(basename "$run"))"
    echo "  commit $(git -C "$SRC" rev-parse --short HEAD)"
  fi
}

if [ -n "$CORRIGER" ]; then
  corriger "$(cd "$CORRIGER" && pwd)"; exit $?
fi
if [ -n "$REJUGER" ]; then
  s=$(juger "$REJUGER"); echo "score : $s / 100 — $REJUGER/rapport.md"; exit 0
fi

jour=$(date +%Y-%m-%d)
mkdir -p "$HERE/runs"
n=$(find "$HERE/runs" -maxdepth 1 -name "$jour-iter*" 2>/dev/null | wc -l)
for t in $(seq "$TOURS"); do
  n=$((n + 1))
  run="$HERE/runs/$jour-iter$n"
  mkdir -p "$run/captures"
  echo "Tour $t/$TOURS → $run"
  git -C "$SRC" rev-parse --short HEAD >"$run/commit"
  tester "$run" desktop
  tester "$run" mobile
  s=$(juger "$run")
  echo "  score : $s / 100"
  printf -- '- %s — commit %s — **%s / 100**\n' "$(basename "$run")" "$(cat "$run/commit")" "$s" >>"$HERE/runs/HISTORIQUE.md"
  if python3 -c "import sys; sys.exit(0 if float('$s') >= $SEUIL else 1)"; then
    echo "Seuil $SEUIL atteint."; break
  fi
  [ "$t" -lt "$TOURS" ] && corriger "$run"
done
echo "Rapport : $run/rapport.md"
