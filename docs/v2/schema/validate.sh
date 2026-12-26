#!/bin/sh
# Valide un bundle de workflow v0 dans un conteneur jetable (pas de node sur l'hôte).
# Usage : docs/v2/schema/validate.sh [bundle.yaml]   (défaut : docs/v2/pj-gen.workflow.yaml)
# Dépendances (yaml, ajv) installées dans un cache jetable, versions épinglées,
# sans scripts d'installation. DEPS_CACHE=<dossier> pour réutiliser un cache.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/../../.." && pwd)
bundle=${1:-docs/v2/pj-gen.workflow.yaml}
image=${IMAGE:-local/pj-gen:latest}
cache=${DEPS_CACHE:-$(mktemp -d)}

if [ ! -d "$cache/node_modules/yaml" ] || [ ! -d "$cache/node_modules/ajv" ]; then
  docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$cache:/deps" -w /deps \
    --entrypoint npm "$image" install --no-save --ignore-scripts --no-audit --no-fund \
    --prefix /deps yaml@2.8.1 ajv@8.17.1 >/dev/null
fi

docker run --rm --network none --read-only --user "$(id -u):$(id -g)" \
  -v "$repo:/repo:ro" -v "$cache:/deps:ro" -e DEPS_DIR=/deps -w /repo \
  --entrypoint node "$image" docs/v2/schema/validate.mjs "$bundle" \
  --builders server/src/prompts/steps.ts
