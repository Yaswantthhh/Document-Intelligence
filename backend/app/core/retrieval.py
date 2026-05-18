"""Semantic search: embed query → search ChromaDB → ranked chunks."""
from __future__ import annotations

from .store import embed, get_collection


def retrieve_chunks(
    question: str,
    doc_ids: list[str] | None = None,
    top_k: int = 5,
) -> list[dict]:
    """
    Return top-k semantically relevant chunks for a question.
    Optionally restrict search to specific doc_ids.
    """
    collection = get_collection()
    total = collection.count()
    if total == 0:
        return []

    query_embedding = embed([question])[0]

    where: dict | None = None
    if doc_ids:
        where = {"doc_id": doc_ids[0]} if len(doc_ids) == 1 else {"doc_id": {"$in": doc_ids}}

    params: dict = {
        "query_embeddings": [query_embedding],
        "n_results": min(top_k, total),
        "include": ["documents", "metadatas", "distances"],
    }
    if where:
        params["where"] = where

    results = collection.query(**params)

    chunks = []
    if results["ids"] and results["ids"][0]:
        for i, _ in enumerate(results["ids"][0]):
            distance = results["distances"][0][i]
            # Cosine space: distance in [0,1] for typical embeddings
            relevance = round(max(0.0, 1.0 - distance), 4)
            meta = results["metadatas"][0][i]
            chunks.append({
                "text": results["documents"][0][i],
                "filename": meta["filename"],
                "page": meta["page"],
                "doc_id": meta["doc_id"],
                "relevance": relevance,
            })

    return sorted(chunks, key=lambda x: x["relevance"], reverse=True)
