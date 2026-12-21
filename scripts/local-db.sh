#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
umask 077
dir="$PWD/.local-db"
data="$dir/data"
port=55439
if [ "${1:-}" = stop ]; then
  exec pg_ctl -D "$data" stop
fi
mkdir -p "$dir"
chmod 700 "$dir"
if [ ! -f "$data/PG_VERSION" ]; then
  initdb -D "$data" --auth-local=trust --auth-host=reject -U resume_admin >/dev/null
fi
# Only the owner of this private directory can access the Unix socket.
if ! pg_ctl -D "$data" status >/dev/null; then
  pg_ctl -D "$data" -l "$dir/postgres.log" -o "-k '$dir' -h '' -p $port" start
fi
export PGHOST="$dir" PGPORT="$port" PGUSER=resume_admin
if [ "$(psql -X -d postgres -Atc "SELECT 1 FROM pg_database WHERE datname='resume_builder'")" != 1 ]; then
  createdb resume_builder
fi
export DATABASE_URL="postgresql://resume_admin@localhost:$port/resume_builder?host=$dir"
node_modules/.bin/prisma migrate deploy
if [ ! -e .env.development.local ]; then
  {
    printf 'DATABASE_URL="%s"\n' "$DATABASE_URL"
    echo 'BETTER_AUTH_URL=http://localhost:3000'
    printf 'BETTER_AUTH_SECRET=%s\n' "$(openssl rand -hex 32)"
    echo 'LOCAL_PASSWORD_AUTH=true'
  } > .env.development.local
fi
