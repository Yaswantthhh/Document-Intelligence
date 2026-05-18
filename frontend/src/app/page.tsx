"use client";

import { useState, useEffect, useCallback } from "react";
import { Brain, Wifi, WifiOff } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import DocumentList from "@/components/DocumentList";
import QueryInterface from "@/components/QueryInterface";
import AnswerCard from "@/components/AnswerCard";

export interface Document {
  doc_id: string;
  filename: string;
  total_pages: number;
  chunk_count: number;
}

export interface Source {
  filename: string;
  page: number;
  relevance: number;
}

export interface Answer {
  answer: string;
  sources: Source[];
  confidence: string;
  question: string;
}

const API = "";

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch(`${API}/health`, { cache: "no-store" });
      setApiOnline(res.ok);
    } catch {
      setApiOnline(false);
    }
  }, []);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/documents`);
      const data = await res.json();
      setDocuments(data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    checkHealth();
    fetchDocuments();
    const interval = setInterval(checkHealth, 30_000);
    return () => clearInterval(interval);
  }, [checkHealth, fetchDocuments]);

  const handleUploaded = (doc: Document) => {
    setDocuments((prev) => {
      const exists = prev.find((d) => d.doc_id === doc.doc_id);
      return exists ? prev : [doc, ...prev];
    });
  };

  const handleDeleted = (doc_id: string) => {
    setDocuments((prev) => prev.filter((d) => d.doc_id !== doc_id));
    setAnswer(null);
  };

  const handleQuery = async (question: string, docIds: string[]) => {
    setIsQuerying(true);
    setAnswer(null);
    try {
      const res = await fetch(`${API}/api/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, doc_ids: docIds.length > 0 ? docIds : null, top_k: 5 }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Query failed");
      }
      setAnswer(await res.json());
    } catch (err: unknown) {
      setAnswer({
        answer: `Error: ${err instanceof Error ? err.message : "Unknown error"}`,
        sources: [],
        confidence: "low",
        question,
      });
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="flex flex-col h-screen" style={{ background: "#020817" }}>

      {/* ── Header ── */}
      <header className="shrink-0 flex items-center gap-3 px-5 py-3 border-b border-slate-800/80"
        style={{ background: "rgba(2,8,23,0.95)", backdropFilter: "blur(12px)" }}>

        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-600 rounded-lg blur-sm opacity-60" />
            <div className="relative p-2 bg-indigo-600 rounded-lg">
              <Brain size={18} className="text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-sm font-bold gradient-text tracking-tight">Document Intelligence</h1>
            <p className="text-[10px] text-slate-500 leading-none mt-0.5">RAG · Claude · Semantic Search</p>
          </div>
        </div>

        <div className="flex-1" />

        {/* API Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-800 bg-slate-900/60">
          {apiOnline === null ? (
            <span className="w-1.5 h-1.5 rounded-full bg-slate-600 skeleton" />
          ) : apiOnline ? (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-dot-online" />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          )}
          <span className="text-[10px] text-slate-400">
            {apiOnline === null ? "Connecting…" : apiOnline ? "API online" : "API offline"}
          </span>
          {apiOnline === false
            ? <WifiOff size={10} className="text-red-400" />
            : <Wifi size={10} className="text-slate-600" />}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
          <span className="text-[10px] font-semibold text-indigo-400">Powered by Claude</span>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <aside className="w-72 shrink-0 flex flex-col border-r border-slate-800/80 overflow-hidden"
          style={{ background: "rgba(8,15,35,0.8)" }}>
          <UploadZone onUploaded={handleUploaded} />
          <DocumentList documents={documents} onDeleted={handleDeleted} />
        </aside>

        {/* Main */}
        <main className="flex-1 flex flex-col overflow-hidden" style={{ background: "#020817" }}>
          <div className="flex-1 overflow-y-auto p-6">
            {answer ? (
              <AnswerCard answer={answer} />
            ) : (
              <EmptyState hasDocuments={documents.length > 0} isQuerying={isQuerying} onSuggest={(q) => handleQuery(q, [])} />
            )}
          </div>

          <div className="border-t border-slate-800/80 px-5 py-4 shrink-0"
            style={{ background: "rgba(8,15,35,0.9)", backdropFilter: "blur(8px)" }}>
            <QueryInterface documents={documents} isLoading={isQuerying} onQuery={handleQuery} />
          </div>
        </main>
      </div>
    </div>
  );
}

function EmptyState({
  hasDocuments,
  isQuerying,
  onSuggest,
}: {
  hasDocuments: boolean;
  isQuerying: boolean;
  onSuggest: (q: string) => void;
}) {
  if (isQuerying) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-5 animate-fade-in">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center animate-pulse-ring">
            <Brain size={28} className="text-indigo-400" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-slate-200 font-semibold">Searching your documents…</p>
          <p className="text-slate-500 text-sm mt-1">Reading, reasoning, and citing sources</p>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-6 py-12 animate-fade-slide-up">

      <div className="relative">
        <div className="absolute inset-0 bg-indigo-600/20 rounded-3xl blur-xl" />
        <div className="relative w-20 h-20 rounded-3xl bg-slate-900 border border-slate-700/60 flex items-center justify-center">
          <Brain size={36} className="text-indigo-400" />
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
          {hasDocuments ? "Ask anything" : "Get started"}
        </h2>
        <p className="text-slate-500 text-sm mt-2 max-w-xs leading-relaxed">
          {hasDocuments
            ? "Instant answers, exact citations — straight from your documents."
            : "Upload one or more PDFs to begin. Then ask questions and get answers with exact page citations."}
        </p>
      </div>

      {!hasDocuments && (
        <div className="flex flex-col gap-2 w-full max-w-xs">
          {[
            { step: "1", text: "Upload a PDF from the sidebar" },
            { step: "2", text: "Wait for indexing to complete" },
            { step: "3", text: "Ask any question below" },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-center gap-3 px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-left">
              <span className="w-5 h-5 bg-indigo-600/20 border border-indigo-500/30 rounded-full flex items-center justify-center text-[10px] font-bold text-indigo-400 shrink-0">
                {step}
              </span>
              <span className="text-xs text-slate-400">{text}</span>
            </div>
          ))}
        </div>
      )}

      {hasDocuments && (
        <div className="flex flex-col gap-2 w-full max-w-sm">
          <p className="text-xs text-slate-600 uppercase tracking-wider font-medium mb-1">Try asking</p>
          {["What is the main topic?", "Summarize the key findings", "What are the conclusions?"].map((q) => (
            <button
              key={q}
              onClick={() => onSuggest(q)}
              className="px-4 py-2.5 bg-slate-900/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/5 rounded-xl text-sm text-slate-400 hover:text-slate-200 transition-all text-left cursor-pointer"
            >
              &ldquo;{q}&rdquo;
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
