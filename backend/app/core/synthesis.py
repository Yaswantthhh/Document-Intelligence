"""Answer synthesis: retrieved chunks + question → Claude → cited answer."""
from __future__ import annotations

import os

from anthropic import Anthropic

_client: Anthropic | None = None


def _get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
    return _client


SYSTEM_PROMPT = """You are a precise document analyst. Your job is to answer questions
using ONLY the document excerpts provided.

Rules:
- Cite sources inline as (filename, p.X) after each key fact
- If the answer is not in the provided excerpts, say: "This information was not found in the indexed documents."
- Never fabricate information
- Be concise and direct
- Use bullet points for multi-part answers"""


def synthesize_answer(question: str, chunks: list[dict]) -> dict:
    """
    Call Claude with retrieved chunks as context.
    Returns {answer, sources, confidence, question}.
    """
    if not chunks:
        return {
            "answer": "No relevant information was found in the indexed documents. "
                      "Try uploading a document first or rephrase your question.",
            "sources": [],
            "confidence": "low",
            "question": question,
        }

    # Build context block (top 5 chunks max to stay within context window)
    context = "\n\n---\n\n".join(
        f"[{c['filename']} — Page {c['page']}]\n{c['text']}"
        for c in chunks[:5]
    )

    response = _get_client().messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1500,
        system=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Question: {question}\n\nDocument excerpts:\n{context}",
            }
        ],
    )

    # Confidence based on top chunk relevance
    top_score = chunks[0]["relevance"]
    confidence = "high" if top_score > 0.65 else "medium" if top_score > 0.40 else "low"

    # Deduplicated sources
    seen: set[str] = set()
    sources = []
    for c in chunks[:5]:
        key = f"{c['filename']}_{c['page']}"
        if key not in seen:
            seen.add(key)
            sources.append({
                "filename": c["filename"],
                "page": c["page"],
                "relevance": c["relevance"],
            })

    return {
        "answer": response.content[0].text,
        "sources": sources,
        "confidence": confidence,
        "question": question,
    }
