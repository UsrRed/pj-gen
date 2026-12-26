#!/usr/bin/env bash
# Boucle UX de pj-gen : testeur (navigateur headless via MCP Playwright) →
# juge séparé (captures + scénarios + grille, jamais le code) → score →
# comparatif avec le tour précédent (garde-fou anti-régression, hors score) →
# correcteur → on recommence, jusqu'au seuil confirmé ou au plafond.
#
#   ux/boucle.sh                    un tour : test + jugement (+ comparatif), sans modifier le code
#   ux/boucle.sh --corrections 3    jusqu'à 3 tentatives (correction d'après le MEILLEUR tour → test → jugement)
#
# Cliquet : une correction n'est GARDÉE que si son score dépasse celui du meilleur
# tour retenu (runs/MEILLEUR) ET que le comparatif — fait contre ce meilleur tour —
# ne signale aucune régression majeure ou bloquante. Sinon : `git revert` du commit
# de correction (jamais de reset), retour à l'état du meilleur tour, et le correcteur
# retente avec le rapport du meilleur tour + la raison du rejet. Tout est tracé dans
# runs/HISTORIQUE.md (retenu / rejeté + raison).
#   ux/boucle.sh --juger <run>      rejuge un run existant (mêmes captures)
#   ux/boucle.sh --corriger <run>   applique seulement le correcteur au rapport d'un run
#
# Seuil : un tour à ≥ UX_SEUIL déclenche 2 jugements de plus sur les mêmes
# captures ; le seuil n'est validé que si la MÉDIANE des 3 est ≥ UX_SEUIL.
# Variables : UX_SEUIL (90), UX_CORRECTIONS (5 problèmes par tour),
#             UX_CONSIGNE (priorités imposées au correcteur, texte libre),
#             UX_MODELE (modèle claude, défaut : celui de la CLI).
# Chaque tour écrit ux/runs/<date>-iter<N>/ (captures, journaux, rapport, score).
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$(cd "$HERE/.." && pwd)"
SEUIL="${UX_SEUIL:-90}"
NCORR="${UX_CORRECTIONS:-5}"
CORRECTIONS=0
REJUGER=""
CORRIGER=""
MCP_IMAGE=mcr.microsoft.com/playwright/mcp:latest
MODELE=(); if [ -n "${UX_MODELE:-}" ]; then MODELE=(--model "$UX_MODELE"); fi

while [ $# -gt 0 ]; do
  case "$1" in
    --corrections) CORRECTIONS="$2"; shift 2 ;;
    --juger) REJUGER="$2"; shift 2 ;;
    --corriger) CORRIGER="$2"; shift 2 ;;
    *) sed -n '2,25p' "$0"; exit 2 ;;
  esac
done
[ "$CORRECTIONS" -le 4 ] || { echo "plafond : 4 corrections" >&2; exit 2; }
MEILLEUR_F="$HERE/runs/MEILLEUR"   # nom du meilleur tour retenu (cliquet)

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
  # Mobile : viewport FIXE 390×844 (navigateur-mobile.json) — le profil « iPhone 13 »
  # donnait 390×664 ou 390×844 selon les tours, ce qui faisait varier les verdicts.
  local vol="" opts='"--isolated","--viewport-size","1440x900"'
  if [ "$1" = mobile ]; then vol=',"-v","'"$HERE"'/navigateur-mobile.json:/cfg/mobile.json:ro"'; opts='"--config","/cfg/mobile.json"'; fi
  cat <<EOF
{"mcpServers":{"navigateur":{"command":"docker","args":["run","-i","--rm","--init",
 "--network","pjgen-ux","-v","$2:/out"$vol,"$MCP_IMAGE",
 $opts,"--output-dir","/out","--allow-unrestricted-file-access"]}}}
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

juger() { # juger RUN [SUFFIXE] -> score
  local run=$1 suf=${2:-} j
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
      >"$run/juge-sortie${suf:+-$suf}.md" 2>"$run/juge${suf:+-$suf}.err") || echo "  ! juge : code $?" >&2
  rm -rf "$j"
  python3 "$HERE/score.py" "$run/juge-sortie${suf:+-$suf}.md" "$run" $suf
}

precedent() { # precedent RUN -> run précédent qui a des captures (ou rien)
  local cur; cur=$(basename "$1")
  find "$HERE/runs" -mindepth 1 -maxdepth 1 -type d -name '*-iter*' -printf '%f\n' | sort -V \
    | awk -v c="$cur" '$0 == c {print p; exit} {p = $0}' \
    | while read -r r; do
        if [ -n "$r" ] && [ -n "$(ls -A "$HERE/runs/$r/captures" 2>/dev/null)" ]; then echo "$HERE/runs/$r"; fi
      done || true
}

comparer() { # comparer RUN [REFERENCE] -> nb de régressions (garde-fou, hors score)
  local run=$1 av=${2:-} j
  [ -n "$av" ] || av=$(precedent "$run")
  if [ -z "$av" ]; then echo "  (pas de tour précédent avec captures : pas de comparatif)" >&2; echo 0; return; fi
  echo "  comparatif avec $(basename "$av")…" >&2
  j=$(mktemp -d "${TMPDIR:-/tmp}/pjgen-ux-comp.XXXXXX")
  mkdir -p "$j/avant" "$j/apres"
  cp -r "$av/captures" "$j/avant/"; cp "$av"/journal-*.md "$j/avant/" 2>/dev/null || true
  cp -r "$run/captures" "$j/apres/"; cp "$run"/journal-*.md "$j/apres/" 2>/dev/null || true
  cp "$HERE/scenarios.md" "$j/"
  gabarit "$HERE/prompts/comparatif.md" AVANT="$(basename "$av")" APRES="$(basename "$run")" >"$run/prompt-comparatif.md"
  (cd "$j" && claude -p "$(cat "$run/prompt-comparatif.md")" "${MODELE[@]}" \
      --strict-mcp-config --tools "Read" --allowedTools "Read" \
      >"$run/comparatif-sortie.md" 2>"$run/comparatif.err") || echo "  ! comparatif : code $?" >&2
  rm -rf "$j"
  python3 "$HERE/comparatif.py" "$run/comparatif-sortie.md" "$run" "$(basename "$av")"
}

ge() { python3 -c "import sys; sys.exit(0 if float('$1') >= float('$2') else 1)"; }

graves() { # graves RUN -> nb de régressions majeures ou bloquantes du comparatif
  python3 -c "import json,sys
try: d=json.load(open(sys.argv[1]))
except Exception: print(0); sys.exit()
print(sum(1 for r in d.get('regressions', []) if r.get('gravite') in ('majeur', 'bloquant')))" "$1/comparatif.json"
}

score_de() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['score'])" "$1/score.json"; }

tour() { # tour [REFERENCE] -> teste, juge, compare ; globals S, GRAVES, LIGNE, CONFIRME (0 = médiane ≥ seuil)
  local ref=${1:-}
  n=$((n + 1))
  run="$HERE/runs/$jour-iter$n"
  mkdir -p "$run/captures"
  echo "Tour → $run"
  git -C "$SRC" rev-parse --short HEAD >"$run/commit"
  tester "$run" desktop
  tester "$run" mobile
  local s2 s3 med regs
  CONFIRME=1
  S=$(juger "$run")
  echo "  score : $S / 100"
  regs=$(comparer "$run" "$ref")
  GRAVES=$(graves "$run")
  echo "  régressions signalées : $regs (dont majeures/bloquantes : $GRAVES)"
  LIGNE="- $(basename "$run") — grille v2 — commit $(cat "$run/commit") — **$S / 100** — régressions : $regs (graves : $GRAVES)${ref:+ vs $(basename "$ref")}"
  if ge "$S" "$SEUIL"; then
    echo "  ≥ $SEUIL : 2 jugements de confirmation…"
    s2=$(juger "$run" 2); s3=$(juger "$run" 3)
    med=$(python3 -c "import statistics; print(statistics.median([$S, $s2, $s3]))")
    echo "  jugements : $S, $s2, $s3 → médiane $med"
    LIGNE="$LIGNE — confirmation : $S / $s2 / $s3 → médiane **$med**"
    if ge "$med" "$SEUIL"; then CONFIRME=0; fi
  fi
}

corriger() { # corriger RUN [REJET] [SORTIE] -> global CORR_COMMIT (vide si rien de commité)
  local run=$1 rejet=${2:-} out=${3:-$1}
  CORR_COMMIT=""
  echo "  correcteur…"
  gabarit "$HERE/prompts/correcteur.md" N="$NCORR" RAPPORT="$(cat "$run/rapport.md")" \
    CONSIGNE="${UX_CONSIGNE:-(aucune)}" REJET="${rejet:-(aucune tentative rejetée)}" >"$out/prompt-correcteur.md"
  (cd "$SRC" && claude -p "$(cat "$out/prompt-correcteur.md")" "${MODELE[@]}" \
      --strict-mcp-config --tools "Read,Edit,Write,Glob,Grep" --permission-mode acceptEdits \
      >"$out/correcteur.md" 2>"$out/correcteur.err") || echo "  ! correcteur : code $?" >&2
  run=$out
  if ! "$HERE/app.sh" check >"$run/check.log" 2>&1; then
    # Une seule passe de réparation : le correcteur reçoit la fin du journal du check.
    echo "  check KO : passe de réparation…"
    (cd "$SRC" && claude -p "Le typecheck ou les tests web échouent après tes corrections UX. Corrige UNIQUEMENT ces erreurs, sans autre changement, sans commit. Fin du journal :
$(grep -v '^npm notice' "$run/check.log" | tail -60)" "${MODELE[@]}" \
        --strict-mcp-config --tools "Read,Edit,Write,Glob,Grep" --permission-mode acceptEdits \
        >"$run/correcteur-reparation.md" 2>>"$run/correcteur.err") || true
    "$HERE/app.sh" check >"$run/check.log" 2>&1 || { echo "  ! typecheck/tests KO après réparation — voir $run/check.log (arbre de travail laissé tel quel)" >&2; return 1; }
  fi
  if ! git -C "$SRC" diff --quiet -- web server shared docs/DESIGN-SYSTEM.md; then
    git -C "$SRC" add -- web server shared docs/DESIGN-SYSTEM.md
    git -C "$SRC" commit -q -m "fix(ux): address UX judge findings ($(basename "$1"))"
    CORR_COMMIT=$(git -C "$SRC" rev-parse --short HEAD)
    echo "  commit $CORR_COMMIT"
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
n=$(find "$HERE/runs" -maxdepth 1 -name "$jour-iter*" | wc -l)
run=""
if [ "$CORRECTIONS" -eq 0 ]; then
  tour; echo "$LIGNE" >>"$HERE/runs/HISTORIQUE.md"
  if [ "$CONFIRME" = 0 ]; then echo "Seuil $SEUIL confirmé (médiane)."; fi
else
  [ -s "$MEILLEUR_F" ] || find "$HERE/runs" -mindepth 1 -maxdepth 1 -type d -name '*-iter*' -printf '%f\n' | sort -V | tail -1 >"$MEILLEUR_F"
  best="$HERE/runs/$(cat "$MEILLEUR_F")"
  [ -f "$best/rapport.md" ] || { echo "aucun rapport pour le meilleur tour $(basename "$best")" >&2; exit 1; }
  rejet=""
  for c in $(seq "$CORRECTIONS"); do
    bs=$(score_de "$best")
    echo "Tentative $c/$CORRECTIONS d'après le meilleur tour $(basename "$best") ($bs / 100)"
    # Les sorties du correcteur vont dans le dossier du futur tour.
    mkdir -p "$HERE/runs/$jour-iter$((n + 1))/captures"
    corriger "$best" "$rejet" "$HERE/runs/$jour-iter$((n + 1))" || exit 1
    if [ -z "$CORR_COMMIT" ]; then
      echo "- tentative $c : le correcteur n'a rien modifié — ignorée" >>"$HERE/runs/HISTORIQUE.md"; continue
    fi
    tour "$best"
    raison=""
    ge "$bs" "$S" && raison="score $S ≤ meilleur $bs"
    if [ "$GRAVES" -gt 0 ]; then raison="${raison:+$raison ; }$GRAVES régression(s) majeure(s)/bloquante(s) vs $(basename "$best")"; fi
    if [ -z "$raison" ]; then
      echo "$LIGNE — **RETENU** (commit $CORR_COMMIT)" >>"$HERE/runs/HISTORIQUE.md"
      basename "$run" >"$MEILLEUR_F"; best=$run; rejet=""
      echo "  retenu : nouveau meilleur tour $(basename "$run")"
      if [ "$CONFIRME" = 0 ]; then echo "Seuil $SEUIL confirmé (médiane)."; break; fi
    else
      git -C "$SRC" revert --no-edit "$CORR_COMMIT" >/dev/null
      echo "$LIGNE — **REJETÉ** ($raison) — revert $(git -C "$SRC" rev-parse --short HEAD) de $CORR_COMMIT" >>"$HERE/runs/HISTORIQUE.md"
      echo "  rejeté ($raison) : commit $CORR_COMMIT annulé par revert"
      rejet="Ta tentative précédente (commit $CORR_COMMIT, tour $(basename "$run")) a été ANNULÉE : $raison.
Le code est revenu à l'état du meilleur tour. Évite de refaire la même chose ; voici ce que le juge a reproché à cette tentative :
$(sed -n '/## Comparatif/,/^| Scénario/p' "$run/rapport.md")"
    fi
  done
fi
echo "Meilleur tour retenu : $(cat "$MEILLEUR_F" 2>/dev/null || basename "$run")"
