"""
Tìm hyperparameter tốt nhất bằng Optuna, mỗi trial log vào MLflow.

Chạy:
    python training/tune_params.py --n-trials 20
"""
from __future__ import annotations

import argparse
import logging
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import optuna
from transformers import TrainingArguments
from trl import SFTTrainer

from config import settings
from data.dataset import build_hf_dataset
from mlflow_utils.tracker import log_metrics, log_training_params, start_run
from models.base_model import apply_lora, load_base_model, load_tokenizer

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)


def objective(trial: optuna.Trial) -> float:
    lr = trial.suggest_float("learning_rate", 1e-5, 5e-4, log=True)
    lora_r = trial.suggest_categorical("lora_r", [8, 16, 32])
    lora_alpha = trial.suggest_categorical("lora_alpha", [16, 32, 64])
    batch_size = trial.suggest_categorical("batch_size", [2, 4])
    warmup_ratio = trial.suggest_float("warmup_ratio", 0.03, 0.1)

    # Override settings tạm thời cho trial này
    settings.LORA_R = lora_r
    settings.LORA_ALPHA = lora_alpha

    train_ds, eval_ds = build_hf_dataset(limit=2000)
    tokenizer = load_tokenizer()
    model = load_base_model()
    model = apply_lora(model)

    trial_output = os.path.join(settings.OUTPUT_DIR, f"trial_{trial.number}")
    training_args = TrainingArguments(
        output_dir=trial_output,
        num_train_epochs=1,
        per_device_train_batch_size=batch_size,
        gradient_accumulation_steps=4,
        learning_rate=lr,
        warmup_ratio=warmup_ratio,
        fp16=True,
        logging_steps=20,
        eval_strategy="epoch",
        save_strategy="no",
        report_to="none",
    )

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=train_ds,
        eval_dataset=eval_ds,
        dataset_text_field="text",
        max_seq_length=settings.MAX_SEQ_LENGTH,
        args=training_args,
    )

    run_name = f"optuna-trial-{trial.number}"
    with start_run(run_name=run_name, tags={"optuna_trial": str(trial.number)}):
        log_training_params(
            base_model=settings.BASE_MODEL_ID,
            lora_r=lora_r, lora_alpha=lora_alpha,
            lora_dropout=settings.LORA_DROPOUT,
            learning_rate=lr, epochs=1,
            batch_size=batch_size,
            grad_accum=4,
            max_seq_len=settings.MAX_SEQ_LENGTH,
            dataset_id=settings.DATASET_ID,
        )
        trainer.train()
        eval_result = trainer.evaluate()
        eval_loss = eval_result.get("eval_loss", float("inf"))
        log_metrics({"eval_loss": eval_loss})

    return eval_loss


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--n-trials", type=int, default=20)
    args = parser.parse_args()

    study = optuna.create_study(
        direction="minimize",
        study_name="codellama-hparam-search",
    )
    study.optimize(objective, n_trials=args.n_trials)

    print("\n=== Best hyperparameters ===")
    for k, v in study.best_params.items():
        print(f"  {k}: {v}")
    print(f"  best eval_loss: {study.best_value:.4f}")
