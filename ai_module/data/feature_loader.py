"""
Load dữ liệu từ PostgreSQL (Supabase) bảng AiDatasetItem.

AiDatasetItem schema:
  Id, DatasetId, Prompt (raw_code), Completion (docstring),
  AstSchema, SourceUrl, TokenCount, CodeElementType, IsVerified, CreatedAt
"""
from __future__ import annotations

import logging
from typing import Optional

import pandas as pd
import sqlalchemy as sa

from config.settings import DB_URL, DATASET_ID

logger = logging.getLogger(__name__)


def _get_engine() -> sa.Engine:
    return sa.create_engine(DB_URL, pool_pre_ping=True)


def load_labeled_data(
    dataset_id: Optional[str] = None,
    verified_only: bool = False,
    limit: Optional[int] = None,
) -> pd.DataFrame:
    """
    Lấy các cặp (Prompt=code, Completion=docstring) từ AiDatasetItem.

    Args:
        dataset_id: Lọc theo dataset cụ thể. None → dùng DATASET_ID từ config,
                    nếu config cũng None thì lấy tất cả.
        verified_only: Chỉ lấy bản ghi đã được xác minh (IsVerified=True).
        limit: Giới hạn số bản ghi (dùng khi debug).

    Returns:
        DataFrame với cột: id, prompt, completion, code_element_type, token_count
    """
    engine = _get_engine()
    conditions: list[str] = ['i."Completion" IS NOT NULL', 'i."Prompt" IS NOT NULL']

    _ds_id = dataset_id or DATASET_ID
    if _ds_id:
        conditions.append(f'i."DatasetId" = \'{_ds_id}\'')
    if verified_only:
        conditions.append('i."IsVerified" = TRUE')

    where_clause = " AND ".join(conditions)
    limit_clause = f"LIMIT {limit}" if limit else ""

    sql = f"""
        SELECT
            i."Id"               AS id,
            i."Prompt"           AS prompt,
            i."Completion"       AS completion,
            i."CodeElementType"  AS code_element_type,
            i."TokenCount"       AS token_count,
            i."AstSchema"        AS ast_schema
        FROM "AiDatasetItem" i
        WHERE {where_clause}
        ORDER BY i."CreatedAt" DESC
        {limit_clause}
    """

    df = pd.read_sql(sql, engine)
    logger.info("Loaded %d labeled samples", len(df))
    return df


def load_unlabeled_data(
    dataset_id: Optional[str] = None,
    limit: Optional[int] = None,
) -> pd.DataFrame:
    """
    Lấy dữ liệu thô chưa có nhãn từ AiDatasetUnlabeled.
    Dùng cho pseudo-labeling hoặc kiểm tra thủ công.
    """
    engine = _get_engine()
    conditions = ['u."RawCode" IS NOT NULL']

    _ds_id = dataset_id or DATASET_ID
    if _ds_id:
        conditions.append(f'u."DatasetId" = \'{_ds_id}\'')

    where_clause = " AND ".join(conditions)
    limit_clause = f"LIMIT {limit}" if limit else ""

    sql = f"""
        SELECT
            u."Id"               AS id,
            u."RawCode"          AS raw_code,
            u."CodeElementType"  AS code_element_type,
            u."TokenCount"       AS token_count,
            u."Reason"           AS reason
        FROM "AiDatasetUnlabeled" u
        WHERE {where_clause}
        ORDER BY u."CreatedAt" DESC
        {limit_clause}
    """

    df = pd.read_sql(sql, engine)
    logger.info("Loaded %d unlabeled samples", len(df))
    return df
