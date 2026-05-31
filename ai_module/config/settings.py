"""
Cấu hình toàn bộ ai_module — đọc từ biến môi trường (.env).
"""
import os
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")


def _get_bool(name: str, default: bool = False) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "y", "on"}

# ── Database (Supabase / PostgreSQL)
DB_URL: str = os.getenv(
    "AI_DB_URL",
    "postgresql://postgres:password@localhost:5432/postgres"
)

# ── Model
BASE_MODEL_ID: str = os.getenv("BASE_MODEL_ID", "codellama/CodeLlama-7b-Instruct-hf")
# Sau khi fine-tune, checkpoint được lưu vào đây
FINETUNED_MODEL_DIR: str = os.getenv(
    "FINETUNED_MODEL_DIR", str(ROOT_DIR / "checkpoints" / "codellama-finetuned")
)
HF_TOKEN: str | None = os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACE_HUB_TOKEN")

# ── Training 
OUTPUT_DIR: str = os.getenv("OUTPUT_DIR", str(ROOT_DIR / "checkpoints"))
NUM_TRAIN_EPOCHS: int = int(os.getenv("NUM_TRAIN_EPOCHS", "3"))
PER_DEVICE_TRAIN_BATCH_SIZE: int = int(os.getenv("PER_DEVICE_TRAIN_BATCH_SIZE", "4"))
GRADIENT_ACCUMULATION_STEPS: int = int(os.getenv("GRADIENT_ACCUMULATION_STEPS", "4"))
LEARNING_RATE: float = float(os.getenv("LEARNING_RATE", "2e-4"))
MAX_SEQ_LENGTH: int = int(os.getenv("MAX_SEQ_LENGTH", "1024"))
WARMUP_RATIO: float = float(os.getenv("WARMUP_RATIO", "0.05"))
DATASET_ID: str | None = os.getenv("DATASET_ID")  # None → dùng dataset mới nhất

# ── LoRA 
LORA_R: int = int(os.getenv("LORA_R", "16"))
LORA_ALPHA: int = int(os.getenv("LORA_ALPHA", "32"))
LORA_DROPOUT: float = float(os.getenv("LORA_DROPOUT", "0.05"))
LORA_TARGET_MODULES: list[str] = os.getenv(
    "LORA_TARGET_MODULES", "q_proj,v_proj,k_proj,o_proj"
).split(",")

# ── MLflow 
MLFLOW_TRACKING_URI: str = os.getenv("MLFLOW_TRACKING_URI", "http://localhost:5000")
MLFLOW_EXPERIMENT_NAME: str = os.getenv("MLFLOW_EXPERIMENT_NAME", "codellama-finetune")

# ── Serving 
SERVE_HOST: str = os.getenv("SERVE_HOST", "0.0.0.0")
SERVE_PORT: int = int(os.getenv("SERVE_PORT", "8000"))
MAX_NEW_TOKENS: int = int(os.getenv("MAX_NEW_TOKENS", "256"))
TEMPERATURE: float = float(os.getenv("TEMPERATURE", "0.2"))
INFERENCE_LOAD_IN_4BIT: bool = _get_bool("INFERENCE_LOAD_IN_4BIT", False)
INFERENCE_TORCH_DTYPE: str = os.getenv("INFERENCE_TORCH_DTYPE", "auto")
INFERENCE_DEVICE_MAP: str = os.getenv("INFERENCE_DEVICE_MAP", "auto")
