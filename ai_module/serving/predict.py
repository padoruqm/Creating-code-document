"""
Predictor: load model da fine-tune va sinh docstring tu code input.
Dung boi ca API va evaluate.py.
"""
from __future__ import annotations

import logging
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

from config import settings

logger = logging.getLogger(__name__)

INFERENCE_TEMPLATE = """[INST] Generate a docstring for the following Python code:

```python
{code}
```
[/INST]
"""


def _resolve_torch_dtype() -> torch.dtype:
    value = settings.INFERENCE_TORCH_DTYPE.strip().lower()
    if value == "float32":
        return torch.float32
    if value == "bfloat16":
        return torch.bfloat16
    if value == "float16":
        return torch.float16

    if torch.cuda.is_available():
        return torch.float16
    return torch.float32


def _get_model_device(model: AutoModelForCausalLM) -> torch.device:
    model_device = getattr(model, "device", None)
    if model_device is not None:
        return model_device
    return next(model.parameters()).device


class Predictor:
    """
    Singleton-style wrapper quanh model.
    Duoc khoi tao 1 lan khi FastAPI start, tai su dung cho moi request.
    """

    _instance: "Predictor | None" = None

    def __new__(cls, checkpoint_dir: str | None = None):  # noqa: ARG003
        if cls._instance is None:
            obj = super().__new__(cls)
            obj._loaded = False
            cls._instance = obj
        return cls._instance

    def _load(self, checkpoint_dir: str | None = None) -> None:
        if self._loaded:
            return

        _dir = checkpoint_dir or settings.FINETUNED_MODEL_DIR
        logger.info("Loading fine-tuned model from: %s", _dir)

        self.tokenizer = AutoTokenizer.from_pretrained(
            _dir,
            trust_remote_code=True,
            token=settings.HF_TOKEN,
        )
        self.tokenizer.pad_token = self.tokenizer.eos_token

        torch_dtype = _resolve_torch_dtype()
        model_kwargs: dict[str, object] = {
            "trust_remote_code": True,
            "token": settings.HF_TOKEN,
        }

        if torch.cuda.is_available():
            model_kwargs["device_map"] = settings.INFERENCE_DEVICE_MAP

        if settings.INFERENCE_LOAD_IN_4BIT:
            if torch.cuda.is_available():
                model_kwargs["quantization_config"] = BitsAndBytesConfig(
                    load_in_4bit=True,
                    bnb_4bit_quant_type="nf4",
                    bnb_4bit_compute_dtype=torch.float16,
                    bnb_4bit_use_double_quant=True,
                )
                logger.info("Inference will use 4-bit quantization.")
            else:
                logger.warning(
                    "INFERENCE_LOAD_IN_4BIT=True nhưng máy không có CUDA. "
                    "Bỏ qua 4-bit và fallback sang dtype=%s.",
                    torch_dtype,
                )
                model_kwargs["torch_dtype"] = torch_dtype
        else:
            model_kwargs["torch_dtype"] = torch_dtype

        self.model = AutoModelForCausalLM.from_pretrained(
            _dir,
            **model_kwargs,
        )
        self.model.eval()
        self.model_device = _get_model_device(self.model)
        self._loaded = True
        logger.info(
            "Model loaded and ready. device=%s dtype=%s load_in_4bit=%s",
            self.model_device,
            torch_dtype,
            settings.INFERENCE_LOAD_IN_4BIT,
        )

    def __init__(self, checkpoint_dir: str | None = None):
        self._load(checkpoint_dir)

    def generate(
        self,
        code: str,
        max_new_tokens: int | None = None,
        temperature: float | None = None,
    ) -> dict[str, int | str]:
        prompt = INFERENCE_TEMPLATE.format(code=code.strip())

        inputs = self.tokenizer(prompt, return_tensors="pt")
        inputs = {key: value.to(self.model_device) for key, value in inputs.items()}

        resolved_max_new_tokens = max_new_tokens or settings.MAX_NEW_TOKENS
        resolved_temperature = temperature or settings.TEMPERATURE
        do_sample = resolved_temperature > 0

        generation_kwargs = {
            "max_new_tokens": resolved_max_new_tokens,
            "do_sample": do_sample,
            "pad_token_id": self.tokenizer.eos_token_id,
            "eos_token_id": self.tokenizer.eos_token_id,
        }
        if do_sample:
            generation_kwargs["temperature"] = resolved_temperature

        with torch.no_grad():
            generated_ids = self.model.generate(
                **inputs,
                **generation_kwargs,
            )

        prompt_token_count = int(inputs["input_ids"].shape[-1])
        total_token_count = int(generated_ids.shape[-1])
        completion_token_count = max(0, total_token_count - prompt_token_count)

        completion_ids = generated_ids[0, prompt_token_count:]
        completion = self.tokenizer.decode(completion_ids, skip_special_tokens=True).strip()

        return {
            "docstring": completion,
            "prompt_tokens": prompt_token_count,
            "completion_tokens": completion_token_count,
            "total_tokens": total_token_count,
        }
