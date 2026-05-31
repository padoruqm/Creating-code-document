"""
Đánh giá model sau fine-tune: BLEU, ROUGE-L, exact-match.

Chạy:
    python training/evaluate.py
    python training/evaluate.py --checkpoint path/to/checkpoint --limit 200
"""
from __future__ import annotations

import argparse
import logging
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import evaluate
from tqdm import tqdm

from data.feature_loader import load_labeled_data
from mlflow_utils.tracker import log_eval_results, setup_mlflow
from serving.predict import Predictor

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

bleu_metric = evaluate.load("bleu")
rouge_metric = evaluate.load("rouge")


def run_evaluation(
    checkpoint_dir: str | None = None,
    dataset_id: str | None = None,
    limit: int = 500,
) -> dict[str, float]:
    predictor = Predictor(checkpoint_dir=checkpoint_dir)
    df = load_labeled_data(dataset_id=dataset_id, limit=limit)
    df = df.dropna(subset=["prompt", "completion"])

    predictions, references = [], []
    for _, row in tqdm(df.iterrows(), total=len(df), desc="Evaluating"):
        pred = predictor.generate(row["prompt"])
        predictions.append(str(pred["docstring"]))
        references.append(row["completion"])

    bleu_score = bleu_metric.compute(
        predictions=predictions,
        references=[[r] for r in references],
    )["bleu"]

    rouge_scores = rouge_metric.compute(
        predictions=predictions,
        references=references,
        use_stemmer=True,
    )

    exact_match = sum(
        p.strip().lower() == r.strip().lower()
        for p, r in zip(predictions, references)
    ) / len(predictions)

    results = {
        "bleu": round(bleu_score, 4),
        "rougeL": round(rouge_scores["rougeL"], 4),
        "exact_match": round(exact_match, 4),
        "num_samples": len(predictions),
    }
    logger.info("Evaluation results: %s", results)
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--checkpoint", default=None)
    parser.add_argument("--dataset-id", default=None)
    parser.add_argument("--limit", type=int, default=500)
    parser.add_argument("--log-mlflow", action="store_true")
    args = parser.parse_args()

    results = run_evaluation(
        checkpoint_dir=args.checkpoint,
        dataset_id=args.dataset_id,
        limit=args.limit,
    )

    if args.log_mlflow:
        setup_mlflow()
        log_eval_results(results)

    print("\n=== Evaluation Results ===")
    for k, v in results.items():
        print(f"  {k}: {v}")
