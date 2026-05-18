"""Pydantic request / response models."""
from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel


class UploadResponse(BaseModel):
    doc_id: str
    filename: str
    total_pages: int
    total_chunks: int


class DocumentMeta(BaseModel):
    doc_id: str
    filename: str
    total_pages: int
    chunk_count: int


class QueryRequest(BaseModel):
    question: str
    doc_ids: Optional[List[str]] = None   # None = search all docs
    top_k: int = 5


class Source(BaseModel):
    filename: str
    page: int
    relevance: float


class QueryResponse(BaseModel):
    answer: str
    sources: List[Source]
    confidence: str                        # "high" | "medium" | "low"
    question: str
