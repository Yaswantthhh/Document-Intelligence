"use client";

import { useState } from "react";
import { FileText, Trash2, Loader2, FolderOpen, ChevronRight } from "lucide-react";
import type { Document } from "@/app/page";

export default function DocumentList({
  documents,
  onDeleted,
}: {
  documents: Document[];
  onDeleted: (doc_id: string) => void;
}) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  const handleDeleteClick = (doc: Document) => {
    if (confirming === doc.doc_id) {
      runDelete(doc);
    } else {
      setConfirming(doc.doc_id);
      setTimeout(() => setConfirming((c) => (c === doc.doc_id ? null : c)), 3000);
    }
  };

  const runDelete = async (doc: Document) => {
    setConfirming(null);
    setDeleting(doc.doc_id);
    try {
      await fetch(`/api/documents/${doc.doc_id}`, { method: "DELETE" });
      onDeleted(doc.doc_id);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Section header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/60">
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Library</p>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
          documents.length > 0
            ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
            : "bg-slate-800 text-slate-600"
        }`}>
          {documents.length} {documents.length === 1 ? "doc" : "docs"}
        </span>
      </div>

      {documents.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-4 py-10">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
            <FolderOpen size={20} className="text-slate-700" />
          </div>
          <div>
            <p className="text-sm text-slate-600 font-medium">No documents</p>
            <p className="text-xs text-slate-700 mt-0.5">Upload a PDF above</p>
          </div>
        </div>
      ) : (
        <ul className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {documents.map((doc) => (
            <li key={doc.doc_id} className="group animate-fade-slide-up">
              <div className="flex items-start gap-2.5 p-3 rounded-xl border transition-all duration-150
                bg-slate-900/40 border-slate-800/60 hover:border-slate-700 hover:bg-slate-900/80">

                {/* File icon */}
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText size={12} className="text-indigo-400" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate leading-tight">{doc.filename}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[10px] text-slate-600">{doc.total_pages}p</span>
                    <ChevronRight size={8} className="text-slate-700" />
                    <span className="text-[10px] text-slate-600">{doc.chunk_count} chunks</span>
                  </div>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => handleDeleteClick(doc)}
                  disabled={deleting === doc.doc_id}
                  title={confirming === doc.doc_id ? "Click again to confirm" : "Remove document"}
                  className={`shrink-0 p-1.5 rounded-lg transition-all duration-150 ${
                    confirming === doc.doc_id
                      ? "opacity-100 bg-red-500/10 text-red-400 border border-red-500/30"
                      : "opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 hover:bg-red-500/10"
                  }`}
                >
                  {deleting === doc.doc_id
                    ? <Loader2 size={12} className="animate-spin" />
                    : <Trash2 size={12} />}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
