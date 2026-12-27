#!/bin/sh
# Essai réel, opt-in, de l'adaptateur Claude : 1 appel structuré + 1 courte session
# agentique en lecture seule sur un répertoire jetable, menés par le moteur v2.
# Tourne sur l'HÔTE avec la CLI `claude` et la connexion de l'hôte, comme ux/boucle.sh.
# Ne lit aucun fichier d'identifiants : c'est la CLI qui s'authentifie elle-même.
# Coût : deux appels Haiku courts (quelques centimes d'équivalent, sur la fenêtre d'abonnement).
#
# Usage : v2/packages/adapter-claude/demo/essai-reel.sh [modèle]   (défaut : haiku)
# L'hôte n'a pas node : on extrait le binaire node de l'image local/pj-gen
# (docker create + docker cp, conteneur jamais démarré puis supprimé).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
command -v claude >/dev/null || { echo "claude introuvable sur l'hôte" >&2; exit 2; }
cache=${XDG_CACHE_HOME:-$HOME/.cache}/pjgen-v2
node="$cache/node"
if [ ! -x "$node" ]; then
  mkdir -p "$cache"
  cid=$(docker create "${IMAGE:-local/pj-gen:latest}")
  docker cp "$cid:/usr/local/bin/node" "$node"
  docker rm "$cid" >/dev/null
fi
work=$(mktemp -d "${TMPDIR:-/tmp}/pjgen-essai-XXXXXX")
trap 'rm -rf "$work"' EXIT
NODE_NO_WARNINGS=1 "$node" "$here/essai.ts" "$work" "${1:-haiku}"
