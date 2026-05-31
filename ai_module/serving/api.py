"""
FastAPI serving - .NET backend goi vao day de sinh docstring.

Endpoints:
  POST /generate        - sinh docstring tu code
  POST /generate/batch  - sinh nhieu doan code cung luc
  GET  /health          - health check
  GET  /model/info      - thong tin model + checkpoint
"""
from __future__ import annotations

import logging
import os
import sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from config import settings
from serving.predict import Predictor

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="CodeLlama Documentation Generator",
    description="Fine-tuned CodeLlama API - sinh docstring tu dong tu Python code.",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor: Predictor | None = None


@app.on_event("startup")
async def startup_event() -> None:
    global predictor
    logger.info("Loading model on startup...")
    try:
        predictor = Predictor()
        logger.info("Model loaded successfully.")
    except FileNotFoundError as e:
        logger.error("Model checkpoint not found: %s", e)
        predictor = None


class GenerateRequest(BaseModel):
    code: str = Field(..., description="Python source code can sinh docstring", min_length=10)
    max_new_tokens: int | None = Field(None, ge=32, le=1024)
    temperature: float | None = Field(None, ge=0.0, le=2.0)


class GenerateResponse(BaseModel):
    docstring: str
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


class BatchGenerateRequest(BaseModel):
    items: list[GenerateRequest] = Field(..., max_length=20)


class BatchGenerateResponse(BaseModel):
    results: list[GenerateResponse]


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool


class ModelInfoResponse(BaseModel):
    base_model: str
    checkpoint_dir: str
    checkpoint_exists: bool


@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        model_loaded=predictor is not None and predictor._loaded,
    )


@app.get("/model/info", response_model=ModelInfoResponse, tags=["System"])
async def model_info() -> ModelInfoResponse:
    checkpoint_dir = settings.FINETUNED_MODEL_DIR
    return ModelInfoResponse(
        base_model=settings.BASE_MODEL_ID,
        checkpoint_dir=checkpoint_dir,
        checkpoint_exists=Path(checkpoint_dir).exists(),
    )


@app.post("/generate", response_model=GenerateResponse, tags=["Inference"])
async def generate(req: GenerateRequest) -> GenerateResponse:
    if predictor is None or not predictor._loaded:
        raise HTTPException(
            status_code=503,
            detail="Model chua san sang. Kiem tra checkpoint hoac cho load xong.",
        )

    try:
        result = predictor.generate(
            code=req.code,
            max_new_tokens=req.max_new_tokens,
            temperature=req.temperature,
        )
        return GenerateResponse(
            docstring=str(result["docstring"]),
            model=settings.BASE_MODEL_ID,
            prompt_tokens=int(result["prompt_tokens"]),
            completion_tokens=int(result["completion_tokens"]),
            total_tokens=int(result["total_tokens"]),
        )
    except Exception as e:
        logger.exception("Generate error")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/generate/batch", response_model=BatchGenerateResponse, tags=["Inference"])
async def generate_batch(req: BatchGenerateRequest) -> BatchGenerateResponse:
    if predictor is None or not predictor._loaded:
        raise HTTPException(status_code=503, detail="Model chua san sang.")

    results = []
    for item in req.items:
        try:
            result = predictor.generate(
                code=item.code,
                max_new_tokens=item.max_new_tokens,
                temperature=item.temperature,
            )
            results.append(
                GenerateResponse(
                    docstring=str(result["docstring"]),
                    model=settings.BASE_MODEL_ID,
                    prompt_tokens=int(result["prompt_tokens"]),
                    completion_tokens=int(result["completion_tokens"]),
                    total_tokens=int(result["total_tokens"]),
                )
            )
        except Exception as e:
            logger.warning("Batch item error: %s", e)
            results.append(
                GenerateResponse(
                    docstring="",
                    model=settings.BASE_MODEL_ID,
                    prompt_tokens=0,
                    completion_tokens=0,
                    total_tokens=0,
                )
            )
    return BatchGenerateResponse(results=results)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("serving.api:app", host=settings.SERVE_HOST, port=settings.SERVE_PORT, reload=False)
