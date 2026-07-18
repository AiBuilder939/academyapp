#!/bin/bash
set -e

pnpm install --frozen-lockfile

# Only push DB schema if a database is configured
if [ -n "$DATABASE_URL" ]; then
  pnpm --filter db push
fi
