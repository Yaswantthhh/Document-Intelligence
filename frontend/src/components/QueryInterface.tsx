"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Send, Loader2, ChevronDown, Layers, X } from "lucide-react";
import type { Document } from "@/app/page";

export default function QueryInterface({
  documents,
  isLoading,
  onQuery,
}: {
  documents: Document[];
  isLoading: boolean;
  onQuery: (question: string, docIds: string[]) => void;
}) {
  const [question, setQuestion] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (!question.trim() || isLoading) return;
    onQuery(question.trim(), selectedIds);
    setQuestion("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setQuestion(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 130)}px`;
  };

  const toggleDoc = (doc_id: string) =>
    setSelectedIds((prev) =>
      prev.includes(doc_id) ? prev.filter((id) => id !== doc_id) : [...prev, doc_id]
    );

  const scopeLabel =
    selectedIds.length === 0 ? "All documents"
    : selectedIds.length === 1 ? (documents.find((d) => d.doc_id === selectedIds[0])?.filename ?? "1 doc")
    : `${selectedIds.length} documents`;

  const canSubmit = question.trim().length > 0 && !isLoading && documents.length > 0;

  return (
    <div className="space-y-2.5">

      {/* Scope selector */}
      {documents.length > 0 && (
        <div className="relative">
          <button
            onClick={() => setShowFilter((v) => !v)}
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 transition-colors px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900/60"
          >
            <Layers size={11} className="text-slate-500" />
            <span>
              Scope: <span className="text-indigo-400 font-medium">{scopeLabel}</span>
            </span>
            <ChevronDown
              size={11}
              className={`text-slate-600 transition-transform duration-150 ${showFilter ? "rotate-180" : ""}`}
            />
          </button>

          {showFilter && (
            <div className="absolute bottom-full mb-2 left-0 w-72 z-20 animate-fade-slide-up
              bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                <p className="text-xs font-semibold text-slate-300">Filter documents</p>
                <button onClick={() => setShowFilter(false)} className="text-slate-600 hover:text-slate-400 transition-colors">
                  <X size={13} />
                </button>
              </div>

              <div className="p-2 space-y-0.5 max-h-52 overflow-y-auto">
                {documents.map((doc) => {
                  const checked = selectedIds.includes(doc.doc_id);
                  return (
                    <label
                      key={doc.doc_id}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all ${
                        checked ? "bg-indigo-500/10 border border-indigo-500/20" : "hover:bg-slate-800 border border-transparent"
                      }`}
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0 ${
                        checked ? "bg-indigo-500 border-indigo-500" : "border-slate-600"
                      }`}>
                        {checked && (
                          <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                            <path d="M1 3l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDoc(doc.doc_id)}
                        className="sr-only"
                      />
                      <span className="text-xs text-slate-300 truncate">{doc.filename}</span>
                    </label>
                  );
                })}
              </div>

              {selectedIds.length > 0 && (
                <div className="px-4 py-2.5 border-t border-slate-800">
                  <button
                    onClick={() => setSelectedIds([])}
                    className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    Clear selection — search all
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Input row */}
      <div className="flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={question}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={
              documents.length === 0
                ? "Upload a PDF first…"
                : "Ask a question about your documents… (Enter to send, Shift+Enter for newline)"
            }
            disabled={documents.length === 0 || isLoading}
            rows={1}
            className="input-glow w-full resize-none bg-slate-900 border border-slate-700/60 rounded-2xl px-4 py-3 pr-12 text-sm text-slate-100 placeholder-slate-600 disabled:opacity-40 transition-all duration-150 leading-relaxed"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-150 ${
            canSubmit
              ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/40 hover:shadow-indigo-600/30"
              : "bg-slate-800 text-slate-600 cursor-not-allowed"
          }`}
        >
          {isLoading
            ? <Loader2 size={16} className="animate-spin" />
            : <Send size={15} className={canSubmit ? "" : "opacity-50"} />}
        </button>
      </div>

      {/* Footer hint */}
      <p className="text-[10px] text-slate-700 px-1">
        {documents.length > 0 ? "Enter to send · Shift+Enter for newline" : ""}
      </p>
    </div>
  );
}
