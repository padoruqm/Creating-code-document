"""
Helper bọc MLflow: khởi tạo experiment, log params/metrics/artifacts.
"""
from __future__ import annotations

import logging
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Generator

import mlflow
from mlflow.tracking import MlflowClient

from config import settings

logger = logging.getLogger(__name__)


def setup_mlflow() -> None:
    """Đặt tracking URI và tạo experiment nếu chưa có."""
    mlflow.set_tracking_uri(settings.MLFLOW_TRACKING_URI)
    mlflow.set_experiment(settings.MLFLOW_EXPERIMENT_NAME)
    logger.info(
        "MLflow tracking URI=%s  experiment=%s",
        settings.MLFLOW_TRACKING_URI,
        settings.MLFLOW_EXPERIMENT_NAME,
    )


@contextmanager
def start_run(run_name: str, tags: dict[str, str] | None = None) -> Generator:
    """Context manager bọc mlflow.start_run."""
    setup_mlflow()
    with mlflow.start_run(run_name=run_name, tags=tags or {}) as run:
        logger.info("MLflow run started: %s  (id=%s)", run_name, run.info.run_id)
        yield run
        logger.info("MLflow run finished: %s", run.info.run_id)


def log_training_params(
    base_model: str,
    lora_r: int,
    lora_alpha: int,
    lora_dropout: float,
    learning_rate: float,
    epochs: int,
    batch_size: int,
    grad_accum: int,
    max_seq_len: int,
    dataset_id: str | None,
) -> None:
    mlflow.log_params({
        "base_model": base_model,
        "lora_r": lora_r,
        "lora_alpha": lora_alpha,
        "lora_dropout": lora_dropout,
        "learning_rate": learning_rate,
        "epochs": epochs,
        "batch_size": batch_size,
        "gradient_accumulation_steps": grad_accum,
        "max_seq_length": max_seq_len,
        "dataset_id": dataset_id or "all",
    })


def log_metrics(metrics: dict[str, Any], step: int | None = None) -> None:
    mlflow.log_metrics(metrics, step=step)


def log_checkpoint(checkpoint_dir: str | Path) -> None:
    """Log toàn bộ thư mục checkpoint như artifact."""
    mlflow.log_artifacts(str(checkpoint_dir), artifact_path="checkpoint")
    logger.info("Checkpoint logged to MLflow: %s", checkpoint_dir)


def log_eval_results(results: dict[str, float]) -> None:
    prefixed = {f"eval/{k}": v for k, v in results.items()}
    mlflow.log_metrics(prefixed)


def get_best_run(metric: str = "eval/loss", ascending: bool = True) -> dict:
    """
    Trả về thông tin run tốt nhất trong experiment hiện tại theo metric.
    """
    setup_mlflow()
    client = MlflowClient()
    experiment = client.get_experiment_by_name(settings.MLFLOW_EXPERIMENT_NAME)
    if experiment is None:
        return {}

    runs = client.search_runs(
        experiment_ids=[experiment.experiment_id],
        order_by=[f"metrics.{metric} {'ASC' if ascending else 'DESC'}"],
        max_results=1,
    )
    if not runs:
        return {}

    best = runs[0]
    return {
        "run_id": best.info.run_id,
        "run_name": best.info.run_name,
        "metrics": best.data.metrics,
        "params": best.data.params,
    }
