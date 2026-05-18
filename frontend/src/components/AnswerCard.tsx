"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { FileText, Sparkles, Copy, Check, BookOpen } from "lucide-react";
import type { Answer } from "@/app/page";

const confidenceConfig = {
  high:   { label: "High",   dot: "bg-emerald-400", classes: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" },
  medium: { label: "Medium", dot: "bg-amber-400",   classes: "bg-amber-500/10 text-amber-400 border-amber-500/25" },
  low:    { label: "Low",    dot: "bg-red-400",      classes: "bg-red-500/10 text-red-400 border-red-500/25" },
};

export default function AnswerCard({ answer }: { answer: Answer }) {
  const [copied, setCopied] = useState(false);

  const conf = confidenceConfig[answer.confidence as keyof typeof confidenceConfig]
    ?? confidenceConfig.low;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(answer.answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-fade-slide-up">

      {/* Question echo */}
      <div className="flex items-start gap-3">
        <div className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles size={11} className="text-indigo-400" />
        </div>
        <p className="text-sm text-slate-400 italic leading-relaxed pt-0.5">{answer.question}</p>
      </div>

      {/* Answer card */}
      <div className="rounded-2xl border border-slate-700/60 overflow-hidden"
        style={{ background: "rgba(15,23,42,0.7)" }}>

        {/* Card header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <BookOpen size={13} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Answer</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Confidence badge */}
            <span className={`flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full border ${conf.classes}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
              {conf.label} confidence
            </span>

            {/* Copy button */}
            <button
              onClick={handleCopy}
              title="Copy answer"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all duration-150
                text-slate-500 hover:text-slate-200 border border-transparent hover:border-slate-700 hover:bg-slate-800"
            >
              {copied
                ? <><Check size={11} className="text-emerald-400" /><span className="text-emerald-400">Copied</span></>
                : <><Copy size={11} /><span>Copy</span></>}
            </button>
          </div>
        </div>

        {/* Answer body */}
        <div className="px-5 py-5 answer-content text-sm">
          <ReactMarkdown>{answer.answer}</ReactMarkdown>
        </div>
      </div>

      {/* Sources */}
      {answer.sources.length > 0 && (
        <div className="space-y-2 animate-fade-in">
          <div className="flex items-center gap-2">
            <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest">Sources</p>
            <span className="text-[10px] text-slate-700">({answer.sources.length})</span>
          </div>

          <div className="grid gap-1.5">
            {answer.sources.map((src, i) => {
              const pct = Math.round(src.relevance * 100);
              return (
                <div
                  key={i}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-800/60 bg-slate-900/40 hover:border-slate-700/60 hover:bg-slate-900/80 transition-all duration-150"
                >
                  {/* Rank */}
                  <span className="text-[10px] font-bold text-slate-700 w-4 shrink-0">#{i + 1}</span>

                  {/* Icon */}
                  <div className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center shrink-0">
                    <FileText size={10} className="text-indigo-400" />
                  </div>

                  {/* File info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-300 truncate">{src.filename}</p>
                    <p className="text-[10px] text-slate-600 mt-0.5">Page {src.page}</p>
                  </div>

                  {/* Relevance */}
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span className="text-[10px] font-semibold text-slate-400">{pct}%</span>
                    <div className="w-20 h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: pct >= 75 ? "#6366f1" : pct >= 50 ? "#8b5cf6" : "#475569",
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
