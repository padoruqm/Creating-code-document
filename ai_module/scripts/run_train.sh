#!/bin/bash
# Fine-tune CodeLlama with enhanced error handling, early stopping, and backend notifications
# Usage:
#   bash scripts/run_train.sh
#   bash scripts/run_train.sh --dataset-id <uuid> --epochs 5
#   bash scripts/run_train.sh --resume

set -e
cd "$(dirname "$0")/.."

echo "=================================================="
echo "Starting CodeLlama Fine-tuning Pipeline"
echo "=================================================="
python training/train.py "$@"
echo "=================================================="
echo "Fine-tuning completed successfully!"
echo "=================================================="
