"""FastAPI application entry point."""
from __future__ import annotations

import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Pre-load the embedding model so the first upload isn't slow
    from .core.store import get_embedding_model
    print("Loading embedding model...")
    get_embedding_model()
    print("Embedding model ready.")
    yield


app = FastAPI(
    title="Document Intelligence API",
    description="Upload PDFs and ask questions. Powered by RAG + Claude.",
    version="1.0.0",
    lifespan=lifespan,
)

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from .api.routes import router  # noqa: E402
app.include_router(router)


@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}


@app.get("/")
async def root():
    return {
        "name": "Document Intelligence API",
        "docs": "/docs",
        "endpoints": [
            "POST /api/upload       — Upload and index a PDF",
            "GET  /api/documents    — List indexed documents",
            "DELETE /api/documents/{doc_id} — Remove a document",
            "POST /api/query        — Ask a question",
        ],
    }
