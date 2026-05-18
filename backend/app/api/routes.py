"""FastAPI routes: upload, list, delete, query."""
from __future__ import annotations

import asyncio
import os
from pathlib import Path
from typing import List

import aiofiles
from fastapi import APIRouter, File, HTTPException, UploadFile

from ..core.ingestion import delete_document, ingest_document, list_documents
from ..core.retrieval import retrieve_chunks
from ..core.synthesis import synthesize_answer
from ..models.schemas import (
    DocumentMeta,
    QueryRequest,
    QueryResponse,
    UploadResponse,
)

router = APIRouter(prefix="/api")

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "./uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


# ── Upload ────────────────────────────────────────────────────────────────────

@router.post("/upload", response_model=UploadResponse, summary="Upload and index a PDF")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File exceeds 50 MB limit.")

    dest = UPLOAD_DIR / file.filename
    async with aiofiles.open(dest, "wb") as f:
        await f.write(content)

    try:
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(
            None, ingest_document, str(dest), file.filename
        )
    except ValueError as exc:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        import traceback
        traceback.print_exc()
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Ingestion failed: {exc}")

    return UploadResponse(**result)


# ── Documents ─────────────────────────────────────────────────────────────────

@router.get("/documents", response_model=List[DocumentMeta], summary="List indexed documents")
async def get_documents():
    return list_documents()


@router.delete("/documents/{doc_id}", summary="Remove a document from the index")
async def remove_document(doc_id: str):
    removed = delete_document(doc_id)
    if removed == 0:
        raise HTTPException(status_code=404, detail="Document not found.")
    return {"status": "deleted", "doc_id": doc_id, "chunks_removed": removed}


# ── Query ─────────────────────────────────────────────────────────────────────

@router.post("/query", response_model=QueryResponse, summary="Ask a question over your documents")
async def query_documents(body: QueryRequest):
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    chunks = retrieve_chunks(
        question=body.question,
        doc_ids=body.doc_ids,
        top_k=body.top_k,
    )
    result = synthesize_answer(body.question, chunks)
    return QueryResponse(**result)
