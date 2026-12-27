#!/bin/sh
# Valide un bundle de workflow v0 avec le paquet v2/packages/workflow, dans un
# conteneur jetable (pas de node sur l'hôte).
# Usage : docs/v2/schema/validate.sh [bundle.yaml]   (défaut : docs/v2/pj-gen.workflow.yaml)
# Le schéma et le validateur vivent dans v2/packages/workflow/ (schema/, src/validate.ts).
set -eu
repo=$(cd "$(dirname "$0")/../../.." && pwd)
bundle=${1:-docs/v2/pj-gen.workflow.yaml}
if [ ! -d "$repo/v2/node_modules/yaml" ]; then
  "$repo/v2/run.sh" --net npm ci --ignore-scripts --no-audit --no-fund >/dev/null
fi
exec "$repo/v2/run.sh" node packages/workflow/src/cli.ts "../$bundle" --builders ../server/src/prompts/steps.ts
