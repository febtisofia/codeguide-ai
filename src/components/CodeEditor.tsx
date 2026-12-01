"use client";

import { useRef } from "react";

interface Props {
  value: string;
  onChange: (val: string) => void;
  // Baris yang bermasalah -> disorot pada gutter
  errorLines?: number[];
  label?: string;
}

export default function CodeEditor({
  value,
  onChange,
  errorLines = [],
  label,
}: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lines = value.split("\n");
  const errorSet = new Set(errorLines);

  // Sinkronkan scroll gutter dengan textarea
  function handleScroll() {
    if (gutterRef.current && taRef.current) {
      gutterRef.current.scrollTop = taRef.current.scrollTop;
    }
  }

  // Tekan Tab -> sisipkan 2 spasi, bukan pindah fokus
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = value.slice(0, start) + "  " + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-[#1e1e2e]">
      {label && (
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          <span className="ml-2 text-xs font-medium text-gray-300">{label}</span>
        </div>
      )}
      <div className="relative flex min-h-0 flex-1">
        {/* Gutter nomor baris */}
        <div
          ref={gutterRef}
          className="thin-scroll select-none overflow-hidden bg-[#181825] py-3 text-right font-mono text-xs leading-5 text-gray-500"
          style={{ width: 44 }}
        >
          {lines.map((_, i) => (
            <div
              key={i}
              className={`px-2 ${
                errorSet.has(i + 1)
                  ? "bg-red-500/20 font-bold text-red-300"
                  : ""
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>

        {/* Textarea kode */}
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="code-area thin-scroll min-h-0 flex-1 resize-none bg-transparent py-3 pl-3 pr-3 font-mono text-xs leading-5 text-gray-100 outline-none"
        />
      </div>
    </div>
  );
}
