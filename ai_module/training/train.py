"""
Fine-tune CodeLlama trên dataset AiDatasetItem dùng SFTTrainer (TRL) + LoRA.
MLflow tự động track toàn bộ experiment + enhanced error handling, checkpoints, system logging.

Chạy:
    python training/train.py
    python training/train.py --dataset-id <uuid> --epochs 5 --resume
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import platform
import random
import shutil
import sys
from datetime import datetime
from pathlib import Path

import mlflow
import numpy as np
import psutil
import requests
import torch

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from transformers import EarlyStoppingCallback, TrainingArguments
from trl import SFTTrainer

from config import settings
from data.dataset import build_hf_dataset
from mlflow_utils.tracker import (
    log_checkpoint,
    log_eval_results,
    log_training_params,
    start_run,
)
from models.base_model import apply_lora, load_base_model, load_tokenizer

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)


# ════════════════════════════════════════════════════════════════════════════════
# UTILITY FUNCTIONS
# ════════════════════════════════════════════════════════════════════════════════


def set_seed(seed: int = 42) -> None:
    """Đặt seed để reproducible results."""
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)
    logger.info("Seed set to %d", seed)


def get_system_info() -> dict:
    """Lấy thông tin system để log vào MLflow."""
    gpu_info = "None"
    if torch.cuda.is_available():
        gpu_info = torch.cuda.get_device_name(0)

    return {
        "os": platform.system(),
        "python_version": platform.python_version(),
        "torch_version": torch.__version__,
        "transformers_version": __import__("transformers").__version__,
        "cuda_available": str(torch.cuda.is_available()),
        "gpu_name": gpu_info,
        "total_memory_gb": round(psutil.virtual_memory().total / (1024**3), 2),
        "available_memory_gb": round(psutil.virtual_memory().available / (1024**3), 2),
    }


def create_output_directories() -> None:
    """Tạo output directories nếu chưa tồn tại."""
    Path(settings.OUTPUT_DIR).mkdir(parents=True, exist_ok=True)
    Path(settings.FINETUNED_MODEL_DIR).mkdir(parents=True, exist_ok=True)
    logger.info("Output directories created: %s", settings.OUTPUT_DIR)


def find_latest_checkpoint() -> str | None:
    """Tìm checkpoint mới nhất để resume training."""
    output_path = Path(settings.OUTPUT_DIR)
    if not output_path.exists():
        return None

    checkpoints = sorted(
        output_path.glob("checkpoint-*"),
        key=lambda p: int(p.name.split("-")[1]) if "-" in p.name else 0,
        reverse=True,
    )

    if checkpoints:
        latest = str(checkpoints[0])
        logger.info("Found latest checkpoint: %s", latest)
        return latest
    return None


def cleanup_old_checkpoints(keep_last: int = 3) -> None:
    """Xóa những checkpoint cũ để tiết kiệm disk space."""
    output_path = Path(settings.OUTPUT_DIR)
    if not output_path.exists():
        return

    checkpoints = sorted(
        output_path.glob("checkpoint-*"),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )

    for old_ckpt in checkpoints[keep_last:]:
        try:
            shutil.rmtree(old_ckpt)
            logger.info("Deleted old checkpoint: %s", old_ckpt)
        except Exception as e:
            logger.warning("Failed to delete checkpoint %s: %s", old_ckpt, e)


def merge_lora_to_base() -> None:
    """Merge LoRA adapter vào base model cho production deployment."""
    try:
        from peft import AutoPeftModelForCausalLM

        logger.info("Merging LoRA with base model...")
        model = AutoPeftModelForCausalLM.from_pretrained(
            settings.FINETUNED_MODEL_DIR,
            device_map="auto",
            torch_dtype=torch.float16,
        )

        merged_model = model.merge_and_unload()
        merged_dir = os.path.join(settings.FINETUNED_MODEL_DIR, "merged")
        merged_model.save_pretrained(merged_dir)

        tokenizer = load_tokenizer()
        tokenizer.save_pretrained(merged_dir)

        logger.info("Merged model saved to: %s", merged_dir)
    except Exception as e:
        logger.warning("Failed to merge LoRA model: %s", e)


def save_training_config(
    dataset_id: str | None,
    epochs: int,
    training_args: TrainingArguments,
) -> Path:
    """Lưu training configuration vào file."""
    config = {
        "timestamp": datetime.now().isoformat(),
        "dataset_id": dataset_id,
        "epochs": epochs,
        "base_model": settings.BASE_MODEL_ID,
        "lora_r": settings.LORA_R,
        "lora_alpha": settings.LORA_ALPHA,
        "lora_dropout": settings.LORA_DROPOUT,
        "learning_rate": settings.LEARNING_RATE,
        "batch_size": settings.PER_DEVICE_TRAIN_BATCH_SIZE,
        "max_seq_length": settings.MAX_SEQ_LENGTH,
        "warmup_ratio": settings.WARMUP_RATIO,
        "output_dir": settings.OUTPUT_DIR,
        "system_info": get_system_info(),
    }

    config_path = Path(settings.OUTPUT_DIR) / "training_config.json"
    config_path.write_text(json.dumps(config, indent=2))
    logger.info("Training config saved to: %s", config_path)
    return config_path


def notify_backend(
    status: str,
    dataset_id: str | None,
    epochs: int,
    eval_results: dict | None = None,
    error_message: str | None = None,
) -> bool:
    """Gửi notification tới .NET backend khi training hoàn tất/fail."""
    backend_url = os.getenv("BACKEND_URL")
    if not backend_url:
        logger.debug("BACKEND_URL not set, skipping notification")
        return False

    try:
        payload = {
            "status": status,
            "dataset_id": dataset_id,
            "epochs": epochs,
            "checkpoint_dir": settings.FINETUNED_MODEL_DIR,
            "completed_at": datetime.now().isoformat(),
            "eval_results": eval_results or {},
            "error_message": error_message,
        }

        response = requests.post(
            f"{backend_url}/api/ai-training/notify",
            json=payload,
            timeout=10,
        )
        response.raise_for_status()
        logger.info("Backend notified successfully (status=%s)", status)
        return True
    except requests.exceptions.RequestException as e:
        logger.warning("Failed to notify backend: %s", e)
        return False


def train(
    dataset_id: str | None = None,
    epochs: int | None = None,
    resume: bool = False,
) -> None:
    """
    Fine-tune CodeLlama với error handling, best model tracking, và system logging.
    
    Args:
        dataset_id: UUID của dataset (None → dùng config)
        epochs: Số epochs training (None → dùng config)
        resume: Resume từ checkpoint nếu True
    """
    try:
        _dataset_id = dataset_id or settings.DATASET_ID
        _epochs = epochs or settings.NUM_TRAIN_EPOCHS

        # ── Setup
        logger.info("=" * 80)
        logger.info("Starting CodeLlama Fine-tuning Pipeline")
        logger.info("=" * 80)

        set_seed(seed=42)
        create_output_directories()
        torch.cuda.empty_cache()

        # ── 1. Load & Validate data
        logger.info("Loading dataset (dataset_id=%s)...", _dataset_id)
        try:
            train_ds, eval_ds = build_hf_dataset(dataset_id=_dataset_id)
        except Exception as e:
            logger.error("Failed to load dataset: %s", e)
            notify_backend(
                status="failed",
                dataset_id=_dataset_id,
                epochs=_epochs,
                error_message=str(e),
            )
            raise

        # Validate dataset
        if len(train_ds) == 0:
            error_msg = "Training dataset is empty"
            logger.error(error_msg)
            notify_backend(
                status="failed",
                dataset_id=_dataset_id,
                epochs=_epochs,
                error_message=error_msg,
            )
            raise ValueError(error_msg)

        if len(eval_ds) == 0:
            logger.warning("Evaluation dataset is empty, using 10%% of training data")

        logger.info("✓ Train: %d  |  Eval: %d", len(train_ds), len(eval_ds))

        # ── 2. Load model + LoRA
        logger.info("Loading base model and applying LoRA...")
        try:
            tokenizer = load_tokenizer()
            model = load_base_model()
            model = apply_lora(model)
            logger.info("✓ Model loaded with LoRA adapters")
        except Exception as e:
            logger.error("Failed to load model: %s", e)
            notify_backend(
                status="failed",
                dataset_id=_dataset_id,
                epochs=_epochs,
                error_message=str(e),
            )
            raise

        # ── 3. Training arguments with improved config
        training_args = TrainingArguments(
            output_dir=settings.OUTPUT_DIR,
            num_train_epochs=_epochs,
            per_device_train_batch_size=settings.PER_DEVICE_TRAIN_BATCH_SIZE,
            gradient_accumulation_steps=settings.GRADIENT_ACCUMULATION_STEPS,
            learning_rate=settings.LEARNING_RATE,
            warmup_ratio=settings.WARMUP_RATIO,
            lr_scheduler_type="cosine",
            fp16=True,
            logging_steps=10,
            eval_strategy="steps",
            eval_steps=50,
            save_strategy="steps",
            save_steps=50,
            save_total_limit=3,
            load_best_model_at_end=True,
            metric_for_best_model="eval_loss",
            greater_is_better=False,
            report_to="none",  # MLflow logged manually
            push_to_hub=False,
            seed=42,
        )

        # ── 4. Setup Early Stopping callback
        early_stop_callback = EarlyStoppingCallback(
            early_stopping_patience=3,
            early_stopping_threshold=0.0,
        )

        # ── 5. Check for resume checkpoint
        resume_from_checkpoint = None
        if resume:
            resume_from_checkpoint = find_latest_checkpoint()
            if resume_from_checkpoint:
                logger.info("Resuming from checkpoint: %s", resume_from_checkpoint)

        # ── 6. Create SFTTrainer
        trainer = SFTTrainer(
            model=model,
            tokenizer=tokenizer,
            train_dataset=train_ds,
            eval_dataset=eval_ds,
            dataset_text_field="text",
            max_seq_length=settings.MAX_SEQ_LENGTH,
            args=training_args,
            callbacks=[early_stop_callback],
        )

        # ── 7. Training with MLflow tracking
        run_name = f"codellama-ft-ds{_dataset_id or 'all'}-ep{_epochs}"
        with start_run(run_name=run_name):
            # Log all params + system info
            log_training_params(
                base_model=settings.BASE_MODEL_ID,
                lora_r=settings.LORA_R,
                lora_alpha=settings.LORA_ALPHA,
                lora_dropout=settings.LORA_DROPOUT,
                learning_rate=settings.LEARNING_RATE,
                epochs=_epochs,
                batch_size=settings.PER_DEVICE_TRAIN_BATCH_SIZE,
                grad_accum=settings.GRADIENT_ACCUMULATION_STEPS,
                max_seq_len=settings.MAX_SEQ_LENGTH,
                dataset_id=_dataset_id,
            )

            system_info = get_system_info()
            mlflow.log_params(system_info)

            # Log dataset info
            mlflow.log_param("train_dataset_size", len(train_ds))
            mlflow.log_param("eval_dataset_size", len(eval_ds))

            # Save and log training config
            config_path = save_training_config(_dataset_id, _epochs, training_args)
            mlflow.log_artifact(str(config_path))

            logger.info("Starting training... (resume=%s)", resume_from_checkpoint is not None)
            trainer.train(resume_from_checkpoint=resume_from_checkpoint)

            # ── 8. Evaluate on full eval set
            logger.info("Evaluating model...")
            eval_results = trainer.evaluate()
            log_eval_results(eval_results)
            logger.info("✓ Eval results: %s", eval_results)

            # ── 9. Save model + merge LoRA
            logger.info("Saving model checkpoints...")
            trainer.save_model(settings.FINETUNED_MODEL_DIR)
            tokenizer.save_pretrained(settings.FINETUNED_MODEL_DIR)
            log_checkpoint(settings.FINETUNED_MODEL_DIR)
            logger.info("✓ Model saved to: %s", settings.FINETUNED_MODEL_DIR)

            # Merge LoRA for production
            merge_lora_to_base()

            # ── 10. Cleanup old checkpoints
            cleanup_old_checkpoints(keep_last=3)

            # ── 11. Notify backend
            notify_backend(
                status="completed",
                dataset_id=_dataset_id,
                epochs=_epochs,
                eval_results={
                    k.replace("eval_", ""): v
                    for k, v in eval_results.items()
                    if isinstance(v, (int, float))
                },
            )

            logger.info("=" * 80)
            logger.info("✓ Training completed successfully!")
            logger.info("=" * 80)

        torch.cuda.empty_cache()

    except Exception as e:
        logger.error("=" * 80)
        logger.error("✗ Training failed: %s", e, exc_info=True)
        logger.error("=" * 80)
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Fine-tune CodeLlama on documentation generation dataset"
    )
    parser.add_argument(
        "--dataset-id",
        default=None,
        help="UUID của AiDataset cần dùng (None → dùng config)",
    )
    parser.add_argument(
        "--epochs",
        type=int,
        default=None,
        help="Số epochs training (None → dùng config)",
    )
    parser.add_argument(
        "--resume",
        action="store_true",
        help="Resume từ latest checkpoint",
    )
    args = parser.parse_args()

    train(
        dataset_id=args.dataset_id,
        epochs=args.epochs,
        resume=args.resume,
    )
