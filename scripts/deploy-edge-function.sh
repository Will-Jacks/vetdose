#!/usr/bin/env bash
# Publica a API do VetDose como a Edge Function "vetdose" do Supabase,
# pela API de gerenciamento (não precisa da Supabase CLI).
#
# Uso:  SUPABASE_ACCESS_TOKEN=sbp_... ./scripts/deploy-edge-function.sh
# Token em: https://supabase.com/dashboard/account/tokens
set -euo pipefail
cd "$(dirname "$0")/.."

PROJETO="${SUPABASE_PROJECT_REF:-lnxyxyifobitxujgtqyq}"
: "${SUPABASE_ACCESS_TOKEN:?Defina SUPABASE_ACCESS_TOKEN}"

args=(-F 'metadata={"name":"vetdose","entrypoint_path":"supabase/functions/vetdose/index.ts","import_map_path":"supabase/functions/vetdose/deno.json","verify_jwt":false};type=application/json')
for f in supabase/functions/vetdose/index.ts supabase/functions/vetdose/deno.json \
         $(find backend/src -name '*.js' ! -path 'backend/src/config/*' ! -name server.js | sort); do
  args+=(-F "file=@$f;filename=$f")
done

curl -sS --fail-with-body -X POST \
  "https://api.supabase.com/v1/projects/$PROJETO/functions/deploy?slug=vetdose" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" "${args[@]}"
echo
echo "API: https://$PROJETO.supabase.co/functions/v1/vetdose/api/saude"
