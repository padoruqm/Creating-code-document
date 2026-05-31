#!/bin/bash
# Khởi động MLflow UI
# Dùng: bash scripts/run_mlflow.sh

set -e
cd "$(dirname "$0")/.."

echo "=== Starting MLflow UI at http://localhost:5000 ==="
mlflow ui --host 0.0.0.0 --port 5000
