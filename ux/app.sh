#!/usr/bin/env bash
# Lance une instance JETABLE de pj-gen en mode simulation (PJGEN_FAKE_CLI=1)
# pour la boucle UX. Jamais la prod : conteneur et réseau dédiés, données dans
# le conteneur lui-même (/tmp/ux, détruites avec lui), aucun volume monté en
# écriture, aucun volume pjgen-data.
#
#   ux/app.sh up      construit le front depuis l'arbre de travail, démarre, sème les démos
#   ux/app.sh down    arrête le conteneur (et le réseau s'il est vide)
#   ux/app.sh status  état + URL
#   ux/app.sh logs    journaux du serveur
#   ux/app.sh check   typecheck + tests web de l'arbre de travail (conteneur jetable)
#
# Variables : UX_PORT (4390), UX_IMAGE (local/pj-gen:latest), UX_SEED (1),
#   UX_ENGINE_V2 (micro ; vide = moteur v2 désactivé).
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$(cd "$HERE/.." && pwd)"
NAME=pjgen-ux-app
NET=pjgen-ux
PORT="${UX_PORT:-4390}"
IMAGE="${UX_IMAGE:-local/pj-gen:latest}"
HOST_URL="http://127.0.0.1:$PORT"
# URL vue depuis le navigateur headless (même réseau docker).
NET_URL="http://$NAME:$PORT"

api() { # api METHOD PATH [JSON]
  local m=$1 p=$2 d=${3:-}
  if [ -n "$d" ]; then
    curl -fsS -X "$m" -H 'content-type: application/json' --data "$d" "$HOST_URL$p"
  else
    curl -fsS -X "$m" "$HOST_URL$p"
  fi
}

wait_status() { # wait_status ID STATUS_REGEX TIMEOUT_S
  local id=$1 re=$2 t=${3:-60} s=""
  for _ in $(seq "$t"); do
    s=$(api GET "/api/projects/$id" | python3 -c 'import sys,json;d=json.load(sys.stdin);print((d.get("project") or d).get("status",""))')
    [[ "$s" =~ $re ]] && return 0
    sleep 1
  done
  echo "  ! $id resté en « $s » (attendu $re)" >&2
  return 1
}

create() { # create TITLE PROMPT -> id
  api POST /api/projects "$(python3 -c 'import json,sys;print(json.dumps({"title":sys.argv[1],"initialPrompt":sys.argv[2]}))' "$1" "$2")" \
    | python3 -c 'import sys,json;d=json.load(sys.stdin);print((d.get("project") or d)["id"])'
}

seed() {
  echo "Données de démo…"
  # 1. Cadrage en attente : la simulation a répondu, c'est à l'utilisateur.
  create "Carnet de recettes" "Une petite appli web pour noter mes recettes de cuisine, avec recherche par ingrédient." >/dev/null
  # 2. Projet arrivé au bout de la pipeline (rapport, livrables, gate de déploiement).
  local b
  b=$(create "Suivi de plantes" "Une appli qui me rappelle quand arroser mes plantes d'intérieur.")
  wait_status "$b" '^draft$' 30
  sleep 2
  api POST "/api/projects/$b/generate-spec" '{}' >/dev/null
  wait_status "$b" '^spec_ready$' 30
  api POST "/api/projects/$b/validate-spec" '{}' >/dev/null
  # 3. Projet en échec (PJGEN_FAKE_FAIL_ONCE=echec : la 1re étape outillée échoue une fois).
  local c
  c=$(create "Convertisseur echec" "Un outil en ligne de commande qui convertit des CSV en JSON.")
  wait_status "$c" '^draft$' 30
  sleep 2
  api POST "/api/projects/$c/generate-spec" '{}' >/dev/null
  wait_status "$c" '^spec_ready$' 30
  api POST "/api/projects/$c/validate-spec" '{}' >/dev/null
  wait_status "$b" 'awaiting_deploy_approval|deployed|done' 120 || true
  wait_status "$c" 'failed' 120 || true
  # 4. Une micro-modification sur le projet terminé : une exécution du moteur v2 (Atelier).
  if api GET /api/v2/status | grep -q '"enabled":true'; then
    api POST "/api/projects/$b/micro" '{"request":"Ajoute un bouton pour marquer une plante comme arrosée aujourd’hui."}' >/dev/null || true
    wait_status "$b" 'awaiting_deploy_approval|deployed' 60 || true
  fi
  api GET /api/projects | python3 -c '
import sys,json
for p in json.load(sys.stdin)["projects"]:
    print("  -", p.get("title"), "→", p.get("status"))'
}

up() {
  if docker ps -a --format '{{.Names}}' | grep -qx "$NAME"; then
    echo "$NAME existe déjà — ux/app.sh down d'abord" >&2; exit 1
  fi
  docker network inspect "$NET" >/dev/null 2>&1 || docker network create "$NET" >/dev/null
  # Le code de l'arbre de travail est copié par-dessus /app (node_modules de
  # l'image conservés) puis le front est reconstruit : on teste les
  # modifications locales, pas l'image de prod. Root : /app appartient à root
  # dans l'image ; sans incidence en simulation (claude n'est jamais lancé).
  docker run -d --rm --name "$NAME" --network "$NET" \
    --user root \
    -p "127.0.0.1:$PORT:$PORT" \
    -v "$SRC:/src:ro" \
    -e PJGEN_FAKE_CLI=1 -e PJGEN_FAKE_FAIL_ONCE=echec -e PJGEN_ENGINE_V2="${UX_ENGINE_V2-micro}" \
    -e PJGEN_HOST=0.0.0.0 -e PJGEN_PORT="$PORT" \
    -e PJGEN_DATA_DIR=/tmp/ux/data -e PJGEN_WORKSPACE_ROOT=/tmp/ux/ws \
    -e PJGEN_TICK_MS=2000 -e PJGEN_REPO_SYNC_MS=0 \
    -e TZ=Europe/Paris \
    --entrypoint bash "$IMAGE" -c '
      set -e
      tar -C /src --exclude=./node_modules --exclude="./*/node_modules" --exclude=./node_modules_tmp \
          --exclude=./.git --exclude="./web/dist" --exclude=./ux/runs -cf - . | tar -C /app -xf -
      cd /app && npm run build >/tmp/build.log 2>&1 || { cat /tmp/build.log; exit 1; }
      exec npm run start:fake -w server' >/dev/null
  echo -n "Démarrage de $NAME"
  for _ in $(seq 120); do
    if curl -fsS "$HOST_URL/api/projects" >/dev/null 2>&1; then echo " OK"; break; fi
    if ! docker ps --format '{{.Names}}' | grep -qx "$NAME"; then echo " échec"; exit 1; fi
    echo -n .; sleep 1
  done
  curl -fsS "$HOST_URL/api/projects" >/dev/null || { echo " délai dépassé"; docker logs "$NAME" | tail -30; exit 1; }
  [ "${UX_SEED:-1}" = 1 ] && seed
  status
}

down() {
  docker ps -a --format '{{.Names}}' | grep -qx "$NAME" && docker stop "$NAME" >/dev/null && echo "$NAME arrêté"
  docker network rm "$NET" >/dev/null 2>&1 || true
}

status() {
  if docker ps --format '{{.Names}}' | grep -qx "$NAME"; then
    echo "pj-gen (simulation) : hôte $HOST_URL — navigateur headless $NET_URL"
  else
    echo "pj-gen UX : arrêté"
  fi
}

check() {
  docker run --rm --user root -v "$SRC:/src:ro" --entrypoint bash "$IMAGE" -c '
    set -e
    tar -C /src --exclude=./node_modules --exclude="./*/node_modules" --exclude=./node_modules_tmp \
        --exclude=./.git --exclude="./web/dist" --exclude=./ux/runs -cf - . | tar -C /app -xf -
    cd /app && npm run typecheck && npm test -w web'
}

case "${1:-}" in
  up) up ;;
  down) down ;;
  status) status ;;
  logs) docker logs "$NAME" 2>&1 | tail -"${2:-80}" ;;
  seed) seed ;;
  check) check ;;
  *) sed -n '2,14p' "$0"; exit 2 ;;
esac
