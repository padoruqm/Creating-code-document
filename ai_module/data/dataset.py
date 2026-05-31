"""
Chuyển DataFrame từ feature_loader thành HuggingFace Dataset,
áp dụng prompt template và tokenize cho fine-tuning CodeLlama.
"""
from __future__ import annotations

from typing import Optional
from datasets import Dataset
from transformers import PreTrainedTokenizer

from data.feature_loader import load_labeled_data

# Prompt template cho CodeLlama Instruct
PROMPT_TEMPLATE = """[INST] Generate a docstring for the following Python code:

```python
{code}
```
[/INST]
{docstring}"""


def _format_row(row: dict) -> dict:
    text = PROMPT_TEMPLATE.format(
        code=row["prompt"].strip(),
        docstring=row["completion"].strip(),
    )
    return {"text": text}


def build_hf_dataset(
    dataset_id: Optional[str] = None,
    verified_only: bool = False,
    limit: Optional[int] = None,
    test_size: float = 0.1,
    seed: int = 42,
) -> tuple[Dataset, Dataset]:
    """
    Trả về (train_dataset, eval_dataset) dạng HuggingFace Dataset.

    Args:
        dataset_id: Lọc theo dataset cụ thể.
        verified_only: Chỉ lấy bản ghi IsVerified=True.
        limit: Giới hạn số mẫu (debug).
        test_size: Tỷ lệ tập eval (mặc định 10%).
        seed: Random seed.
    """
    df = load_labeled_data(dataset_id=dataset_id, verified_only=verified_only, limit=limit)
    df = df.dropna(subset=["prompt", "completion"])

    hf_ds = Dataset.from_pandas(df[["prompt", "completion"]], preserve_index=False)
    hf_ds = hf_ds.map(_format_row, remove_columns=["prompt", "completion"])

    split = hf_ds.train_test_split(test_size=test_size, seed=seed)
    return split["train"], split["test"]


def tokenize_dataset(
    dataset: Dataset,
    tokenizer: PreTrainedTokenizer,
    max_length: int = 1024,
) -> Dataset:
    """
    Tokenize dataset cho Trainer. Cắt/pad đến max_length.
    Dùng khi KHÔNG dùng SFTTrainer (SFTTrainer tự tokenize).
    """
    def _tokenize(batch):
        return tokenizer(
            batch["text"],
            truncation=True,
            padding="max_length",
            max_length=max_length,
        )

    return dataset.map(_tokenize, batched=True, remove_columns=["text"])
