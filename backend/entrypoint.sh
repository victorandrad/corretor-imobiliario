#!/bin/sh
set -e

echo "[entrypoint] Rodando migrations..."
node migrate.js

echo "[entrypoint] Iniciando servidor..."
exec node index.js
