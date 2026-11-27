#!/usr/bin/env bash
# Create the schema and load products/variants CSVs into a Postgres database.
# Usage: scripts/seed-db.sh [products.csv] [product_variants.csv]
# Prompts for the connection string (input hidden) unless SEED_DATABASE_URL is set.
# WARNING: replaces all rows in products (cascades to variants and shortlist items).
set -euo pipefail
cd "$(dirname "$0")/.."

PRODUCTS_CSV="${1:-../public.products.csv}"
VARIANTS_CSV="${2:-../public.product_variants.csv}"

if [ -z "${SEED_DATABASE_URL:-}" ]; then
  read -rsp "Postgres connection string (use the unpooled one for Neon): " SEED_DATABASE_URL
  echo
fi

tmpcfg="$(mktemp ./drizzle.seed.XXXXXX.json)"
trap 'rm -f "$tmpcfg"' EXIT
URL="$SEED_DATABASE_URL" node -e 'require("fs").writeFileSync(process.argv[1], JSON.stringify({dialect:"postgresql",schema:"./src/db/schema.ts",dbCredentials:{url:process.env.URL}}))' "$tmpcfg"

echo "Pushing schema..."
npx drizzle-kit push --config="$tmpcfg"

echo "Importing CSVs..."
sql="$(sed -e "s#__PRODUCTS_CSV__#$PRODUCTS_CSV#" -e "s#__VARIANTS_CSV__#$VARIANTS_CSV#" scripts/import-csv.sql)"
printf '%s\n' "$sql" | psql "$SEED_DATABASE_URL" -q
