#!/bin/bash
# Đánh giá model sau fine-tune
# Dùng: bash scripts/run_evaluate.sh
#       bash scripts/run_evaluate.sh --limit 200 --log-mlflow

set -e
cd "$(dirname "$0")/.."

echo "=== Running evaluation ==="
python training/evaluate.py "$@"
