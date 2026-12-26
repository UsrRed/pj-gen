#!/bin/sh
# Lance une commande dans un conteneur jetable (pas de node sur l'hôte).
# Usage : v2/run.sh [--net] <commande…>     ex. v2/run.sh npm test
#   --net : réseau autorisé (seulement pour `npm ci` / `npm install`).
# Le worktree est monté en lecture-écriture (node_modules, bases de test sous /tmp du conteneur).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/.." && pwd)
net="--network none"
if [ "${1:-}" = "--net" ]; then net=""; shift; fi
exec docker run --rm $net --user "$(id -u):$(id -g)" -e HOME=/tmp -e NODE_NO_WARNINGS=1 \
  -v "$repo:/repo" -w /repo/v2 --entrypoint /usr/bin/env "${IMAGE:-local/pj-gen:latest}" "$@"
