# Document Intelligence

Upload PDFs. Ask questions. Get cited answers — instantly.

## What It Does

Document Intelligence is an AI-powered document Q&A system. Upload one or more PDF files, then ask any natural language question. The system finds the most relevant sections across your documents and returns a concise answer with exact page citations.

No more manually skimming reports, contracts, or research papers to find one piece of information.

## Problem It Solves

Reading through large documents to find a specific answer is slow, error-prone, and unscalable — especially when dealing with multiple files at once. Legal teams spend hours reviewing contracts, researchers skim dozens of papers, analysts dig through financial reports, and students re-read entire chapters just to locate one fact.

Document Intelligence eliminates that friction. Ask a question in plain English and get the answer in seconds, with the exact page it came from — so you can verify it yourself.

## Why Not Just Upload to ChatGPT?

| | ChatGPT / OpenAI | Document Intelligence |
|---|---|---|
| **Privacy** | Your file is sent to OpenAI's servers | File never leaves your machine — processed and stored locally |
| **Token cost** | Entire document fed to the model — expensive for large PDFs | Only the 5 most relevant chunks are sent to Claude — 90%+ fewer tokens |
| **File size limits** | Hard limits on context length | No LLM context limit — any size PDF works |
| **Citations** | Paraphrases without reliable page references | Every answer includes exact page numbers you can verify |
| **Multi-doc queries** | One file at a time | Query across multiple documents simultaneously |

## Tech Stack

**Backend** — Python, FastAPI, Anthropic Claude (claude-sonnet-4-6), ChromaDB, sentence-transformers (`all-MiniLM-L6-v2`), PyMuPDF

**Frontend** — Next.js 15, React 18, TypeScript, Tailwind CSS

## Prerequisites

- Python 3.9+
- Node.js 18+
- Anthropic API key → [console.anthropic.com](https://console.anthropic.com)

## Setup

```powershell
# 1. Add your API key to .env
ANTHROPIC_API_KEY=sk-ant-...

# 2. Create virtual environment and install dependencies
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt --prefer-binary

# 3. Install frontend dependencies
cd frontend
npm install
cd ..
```

## Running

**One command:**
```powershell
.\start.ps1
```

**Or manually in two terminals:**

```powershell
# Terminal 1 — Backend
.\.venv\Scripts\Activate.ps1
uvicorn backend.app.main:app --reload --reload-dir backend --port 8000

# Terminal 2 — Frontend
cd frontend
npm run dev
```

| | URL |
|---|---|
| App | http://localhost:3000 |
| API Docs | http://localhost:8000/docs |

## Usage

1. Upload a PDF using the sidebar
2. Wait for indexing to complete
3. Type a question or click a suggestion
4. Get an answer with source citations and page numbers

## Notes

- Only text-based PDFs are supported (no scanned images / OCR)
- Max file size: 50 MB
