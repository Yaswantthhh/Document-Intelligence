"""PDF ingestion pipeline: parse → chunk → embed → store in ChromaDB."""
from __future__ import annotations

import uuid
from pathlib import Path

import fitz  # PyMuPDF

from .store import embed, get_collection


# ── PDF parsing ──────────────────────────────────────────────────────────────

def _extract_pages(pdf_path: str) -> list[dict]:
    """Return [{page: int, text: str}] for every page that has text."""
    doc = fitz.open(pdf_path)
    pages = []
    for page_num, page in enumerate(doc, start=1):
        text = page.get_text().strip()
        if text:
            pages.append({"page": page_num, "text": text})
    doc.close()
    return pages


def _is_scanned(pages: list[dict]) -> bool:
    total = sum(len(p["text"]) for p in pages)
    return total < 200


# ── Chunking ─────────────────────────────────────────────────────────────────

def _chunk_page(page_num: int, text: str, size: int = 800, overlap: int = 100) -> list[dict]:
    """Split a single page's text into overlapping chunks."""
    chunks = []
    start = 0
    while start < len(text):
        end = min(start + size, len(text))

        # Break at a sentence boundary inside the last 150 chars if possible
        if end < len(text):
            for sep in ("\n\n", "\n", ". ", " "):
                pos = text.rfind(sep, end - 150, end)
                if pos != -1:
                    end = pos + len(sep)
                    break

        chunk = text[start:end].strip()
        if len(chunk) > 60:
            chunks.append({"page": page_num, "text": chunk})
        if end >= len(text):
            break
        start = end - overlap

    return chunks


# ── Public API ────────────────────────────────────────────────────────────────

def ingest_document(file_path: str, filename: str) -> dict:
    """
    Full ingestion pipeline.
    Returns metadata dict with doc_id, filename, total_pages, total_chunks.
    Raises ValueError for scanned / unreadable PDFs.
    """
    pages = _extract_pages(file_path)

    if not pages:
        raise ValueError("Could not extract any text from this PDF.")
    if _is_scanned(pages):
        raise ValueError(
            "This PDF appears to be a scanned image. "
            "Only text-based PDFs are supported."
        )

    # Chunk every page
    all_chunks: list[dict] = []
    for p in pages:
        all_chunks.extend(_chunk_page(p["page"], p["text"]))

    if not all_chunks:
        raise ValueError("No usable text chunks could be extracted.")

    # Embed
    texts = [c["text"] for c in all_chunks]
    embeddings = embed(texts)

    # Store
    doc_id = uuid.uuid4().hex[:10]
    collection = get_collection()

    collection.add(
        ids=[f"{doc_id}_{i}" for i in range(len(all_chunks))],
        embeddings=embeddings,
        documents=texts,
        metadatas=[
            {
                "doc_id": doc_id,
                "filename": filename,
                "page": c["page"],
                "total_pages": len(pages),
            }
            for c in all_chunks
        ],
    )

    return {
        "doc_id": doc_id,
        "filename": filename,
        "total_pages": len(pages),
        "total_chunks": len(all_chunks),
    }


def list_documents() -> list[dict]:
    """Return unique documents stored in ChromaDB."""
    collection = get_collection()
    if collection.count() == 0:
        return []

    result = collection.get(include=["metadatas"])
    seen: dict[str, dict] = {}
    for meta in result["metadatas"]:
        doc_id = meta["doc_id"]
        if doc_id not in seen:
            seen[doc_id] = {
                "doc_id": doc_id,
                "filename": meta["filename"],
                "total_pages": meta.get("total_pages", 0),
                "chunk_count": 1,
            }
        else:
            seen[doc_id]["chunk_count"] += 1

    return list(seen.values())


def delete_document(doc_id: str) -> int:
    """Delete all chunks for a document. Returns number of chunks removed."""
    collection = get_collection()
    result = collection.get(where={"doc_id": doc_id})
    if not result["ids"]:
        return 0
    collection.delete(ids=result["ids"])
    return len(result["ids"])
