"use client";

import { useState, useCallback } from "react";
import { Upload, CheckCircle2, AlertCircle, Loader2, FileUp } from "lucide-react";
import type { Document } from "@/app/page";

type Status = "idle" | "uploading" | "success" | "error";

export default function UploadZone({ onUploaded }: { onUploaded: (doc: Document) => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const upload = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setStatus("error");
      setMessage("Only PDF files are supported.");
      setTimeout(() => { setStatus("idle"); setMessage(""); }, 3500);
      return;
    }

    setStatus("uploading");
    setMessage(file.name);
    const form = new FormData();
    form.append("file", file);

    try {
      const base = process.env.NEXT_PUBLIC_API_URL ?? "";
      const res = await fetch(`${base}/api/upload`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed");

      setStatus("success");
      setMessage(`${data.total_chunks} chunks indexed`);
      onUploaded(data as Document);
      setTimeout(() => { setStatus("idle"); setMessage(""); }, 3500);
    } catch (err: unknown) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Upload failed");
      setTimeout(() => { setStatus("idle"); setMessage(""); }, 4000);
    }
  }, [onUploaded]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) upload(file);
  }, [upload]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload(file);
    e.target.value = "";
  };

  const zoneClass =
    isDragging
      ? "border-indigo-400 bg-indigo-500/10 scale-[1.01]"
      : status === "uploading"
      ? "border-indigo-500/60 bg-indigo-500/5"
      : status === "success"
      ? "border-emerald-500/60 bg-emerald-500/5"
      : status === "error"
      ? "border-red-500/50 bg-red-500/5"
      : "border-slate-700/60 hover:border-indigo-500/50 hover:bg-slate-800/40";

  return (
    <div className="p-4 border-b border-slate-800/60">
      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3">Upload</p>

      <label
        className={`relative flex flex-col items-center justify-center gap-2.5 p-5 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 ${zoneClass}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
      >
        <input type="file" accept=".pdf" className="hidden" onChange={onFileChange} />

        {/* Icon */}
        <div className="relative">
          {status === "uploading" && (
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <Loader2 size={20} className="text-indigo-400 animate-spin" />
            </div>
          )}
          {status === "success" && (
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center animate-fade-in">
              <CheckCircle2 size={20} className="text-emerald-400" />
            </div>
          )}
          {status === "error" && (
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center animate-fade-in">
              <AlertCircle size={20} className="text-red-400" />
            </div>
          )}
          {status === "idle" && (
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isDragging ? "bg-indigo-500/20" : "bg-slate-800"}`}>
              {isDragging ? <FileUp size={20} className="text-indigo-400" /> : <Upload size={20} className="text-slate-500" />}
            </div>
          )}
        </div>

        {/* Text */}
        <div className="text-center">
          {status === "idle" && (
            <>
              <p className="text-sm font-medium text-slate-300">
                {isDragging ? "Release to upload" : "Drop PDF here"}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">or click to browse · max 50 MB</p>
            </>
          )}
          {status === "uploading" && (
            <>
              <p className="text-sm font-medium text-indigo-300">Indexing…</p>
              <p className="text-[11px] text-slate-500 truncate max-w-[160px] mt-0.5">{message}</p>
            </>
          )}
          {status === "success" && (
            <>
              <p className="text-sm font-medium text-emerald-300">Indexed successfully</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{message}</p>
            </>
          )}
          {status === "error" && (
            <>
              <p className="text-sm font-medium text-red-300">Upload failed</p>
              <p className="text-[11px] text-red-500/80 mt-0.5 max-w-[180px]">{message}</p>
            </>
          )}
        </div>
      </label>
    </div>
  );
}
