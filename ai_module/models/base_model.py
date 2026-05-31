"""
Load CodeLlama base model và áp dụng LoRA (QLoRA với 4-bit quantization).
"""
from __future__ import annotations

import logging
from pathlib import Path

import torch
from peft import (
    LoraConfig,
    TaskType,
    get_peft_model,
    prepare_model_for_kbit_training,
)
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig,
)

from config import settings

logger = logging.getLogger(__name__)


def load_tokenizer(model_id: str | None = None) -> AutoTokenizer:
    _model_id = model_id or settings.BASE_MODEL_ID
    tokenizer = AutoTokenizer.from_pretrained(_model_id, trust_remote_code=True)
    tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "right"
    return tokenizer


def load_base_model(
    model_id: str | None = None,
    use_4bit: bool = True,
) -> AutoModelForCausalLM:
    """
    Load CodeLlama với QLoRA (4-bit) để tiết kiệm VRAM.
    Tắt use_4bit nếu chạy trên CPU hoặc GPU > 24GB.
    """
    _model_id = model_id or settings.BASE_MODEL_ID
    logger.info("Loading base model: %s", _model_id)

    bnb_config = None
    if use_4bit and torch.cuda.is_available():
        bnb_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_compute_dtype=torch.float16,
            bnb_4bit_use_double_quant=True,
        )

    model = AutoModelForCausalLM.from_pretrained(
        _model_id,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
    )
    model.config.use_cache = False
    model.config.pretraining_tp = 1
    return model


def apply_lora(model: AutoModelForCausalLM) -> AutoModelForCausalLM:
    """
    Chuẩn bị model cho kbit training và gắn LoRA adapter.
    """
    model = prepare_model_for_kbit_training(model)

    lora_cfg = LoraConfig(
        task_type=TaskType.CAUSAL_LM,
        r=settings.LORA_R,
        lora_alpha=settings.LORA_ALPHA,
        lora_dropout=settings.LORA_DROPOUT,
        target_modules=settings.LORA_TARGET_MODULES,
        bias="none",
    )

    model = get_peft_model(model, lora_cfg)
    model.print_trainable_parameters()
    return model


def load_finetuned_model(
    checkpoint_dir: str | None = None,
) -> tuple[AutoModelForCausalLM, AutoTokenizer]:
    """
    Load model đã fine-tune từ checkpoint để serving.
    """
    _dir = checkpoint_dir or settings.FINETUNED_MODEL_DIR
    if not Path(_dir).exists():
        raise FileNotFoundError(
            f"Checkpoint không tồn tại: {_dir}. Hãy chạy training trước."
        )

    logger.info("Loading fine-tuned model from: %s", _dir)
    tokenizer = AutoTokenizer.from_pretrained(_dir, trust_remote_code=True)
    tokenizer.pad_token = tokenizer.eos_token

    model = AutoModelForCausalLM.from_pretrained(
        _dir,
        device_map="auto",
        torch_dtype=torch.float16,
        trust_remote_code=True,
    )
    model.eval()
    return model, tokenizer
