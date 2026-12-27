#!/bin/sh
# Essai réel, opt-in, des évaluateurs : UN appel Haiku (output_judge, sans outil), mené par le
# moteur avec la CLI `claude` et la connexion de l'hôte (comme ux/boucle.sh). Hors `npm test`.
# L'hôte n'a pas node : même binaire que l'essai de l'adaptateur (extrait de local/pj-gen).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
command -v claude >/dev/null || { echo "claude introuvable sur l'hôte" >&2; exit 2; }
node=${XDG_CACHE_HOME:-$HOME/.cache}/pjgen-v2/node
if [ ! -x "$node" ]; then
  mkdir -p "$(dirname "$node")"
  cid=$(docker create "${IMAGE:-local/pj-gen:latest}")
  docker cp "$cid:/usr/local/bin/node" "$node"
  docker rm "$cid" >/dev/null
fi
work=$(mktemp -d "${TMPDIR:-/tmp}/pjgen-essai-eval-XXXXXX")
trap 'rm -rf "$work"' EXIT
NODE_NO_WARNINGS=1 "$node" "$here/essai.ts" "$work" "${1:-haiku}"
