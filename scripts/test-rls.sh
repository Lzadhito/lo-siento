#!/usr/bin/env bash
# Runs the RLS tests on a throwaway local Postgres (no Supabase account needed).
# Needs Postgres server binaries (initdb, pg_ctl). Usage: bun run test:rls
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
[ -x "$BIN/initdb" ] || { echo "Postgres server binaries not found. Set PG_BIN."; exit 1; }
DIR="$(mktemp -d)"
PORT="${PG_PORT:-54329}"
RUN_AS=()
if [ "$(id -u)" = "0" ]; then chown -R postgres "$DIR" 2>/dev/null || true; RUN_AS=(runuser -u postgres --); fi
cleanup() { "${RUN_AS[@]}" "$BIN/pg_ctl" -D "$DIR/data" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$DIR"; }
trap cleanup EXIT
"${RUN_AS[@]}" "$BIN/initdb" -D "$DIR/data" -U postgres -A trust >/dev/null
"${RUN_AS[@]}" "$BIN/pg_ctl" -D "$DIR/data" -o "-p $PORT -k $DIR -c listen_addresses=''" -l "$DIR/log" start -w >/dev/null
PSQL=(psql -h "$DIR" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q)
"${PSQL[@]}" -f "$ROOT/supabase/tests/shim.sql"
for f in "$ROOT"/supabase/migrations/*.sql; do
  case "$f" in *storage.sql) continue ;; esac # storage schema exists only on Supabase
  "${PSQL[@]}" -f "$f"
done
"${PSQL[@]}" -t -A -o /dev/null -f "$ROOT/supabase/tests/rls.sql" 2>&1 | sed "s/^psql:[^ ]* NOTICE:  /  /"
echo "RLS tests passed."
