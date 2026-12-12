#!/usr/bin/env bash
# Applies supabase/migrations + seed to a throwaway Supabase Postgres container and runs the RLS tests.
# Requires Docker. Nothing leaves your machine; the container is removed afterwards.
set -euo pipefail
IMAGE="${SUPABASE_PG_IMAGE:-public.ecr.aws/supabase/postgres:17.12.0.002}"
NAME="sur-rls-test-$$"
cd "$(dirname "$0")/.."
docker run -d --rm --name "$NAME" -e POSTGRES_PASSWORD=postgres "$IMAGE" >/dev/null
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT
for _ in $(seq 1 60); do docker exec "$NAME" pg_isready -U postgres -h localhost >/dev/null 2>&1 && break; sleep 1; done
sleep 3
run() { docker exec -i "$NAME" psql -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
for f in supabase/migrations/*.sql supabase/seed.sql; do
  echo "applying $f"
  run < "$f" 2>&1 | grep -v 'already exists' || true
done
run < supabase/tests/rls.sql 2>&1 | sed -n 's/.*NOTICE:  //p; s/.*ERROR:  /ERROR: /p'
