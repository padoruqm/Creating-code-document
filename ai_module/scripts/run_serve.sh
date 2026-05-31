#!/bin/bash
# Khởi động FastAPI serving
# Dùng: bash scripts/run_serve.sh

set -e
cd "$(dirname "$0")/.."

echo "=== Starting API server on port ${SERVE_PORT:-8000} ==="
uvicorn serving.api:app \
  --host "${SERVE_HOST:-0.0.0.0}" \
  --port "${SERVE_PORT:-8000}" \
  --workers 1
