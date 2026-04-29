#!/bin/sh
set -e

cd /app

# When ./backend is bind-mounted into /app, node_modules may be missing or
# out-of-sync. Reinstall when the marker is absent.
if [ ! -d node_modules ] || [ ! -f node_modules/.installed ]; then
  echo "[entrypoint] Installing npm dependencies..."
  npm install --no-audit --no-fund
  touch node_modules/.installed
fi

echo "[entrypoint] prisma generate..."
npx prisma generate

echo "[entrypoint] prisma db push (creating schema if needed)..."
npx prisma db push --accept-data-loss || true

echo "[entrypoint] starting dev server on :${PORT:-4000} ..."
exec npm run dev
