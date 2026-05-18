"""Singletons for ChromaDB client and the sentence-transformer embedding model."""
from __future__ import annotations

import os
from pathlib import Path

import chromadb
from sentence_transformers import SentenceTransformer

CHROMA_PATH = os.getenv("CHROMA_PATH", "./chroma_db")
EMBED_MODEL  = os.getenv("EMBED_MODEL", "all-MiniLM-L6-v2")

_model: SentenceTransformer | None = None
_collection: chromadb.Collection | None = None


def get_embedding_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(EMBED_MODEL)
    return _model


def get_collection() -> chromadb.Collection:
    global _collection
    if _collection is None:
        Path(CHROMA_PATH).mkdir(parents=True, exist_ok=True)
        client = chromadb.PersistentClient(path=CHROMA_PATH)
        _collection = client.get_or_create_collection(
            name="documents",
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def embed(texts: list[str]) -> list[list[float]]:
    return get_embedding_model().encode(texts, show_progress_bar=False).tolist()
