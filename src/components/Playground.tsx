"use client";

import { useState } from "react";
import Link from "next/link";
import type { Material, LintIssue } from "@/lib/types";
import { lintAll } from "@/lib/cssLinter";
import CodeEditor from "./CodeEditor";
import LivePreview from "./LivePreview";
import ErrorPanel from "./ErrorPanel";
import ChatbotPanel from "./ChatbotPanel";

type MobileTab = "code" | "preview" | "error" | "chat";
type FileTab = "html" | "css";

export default function Playground({ material }: { material: Material }) {
  const [html, setHtml] = useState(material.starterHtml);
  const [css, setCss] = useState(material.starterCss);
  const [issues, setIssues] = useState<LintIssue[]>([]);
  const [checked, setChecked] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("code");
  const [fileTab, setFileTab] = useState<FileTab>("css");
  const [showObjectives, setShowObjectives] = useState(false);

  // Baris error khusus CSS (untuk disorot di gutter editor CSS)
  const cssErrorLines = issues
    .filter((i) => i.source === "css")
    .map((i) => i.line);
  const htmlErrorLines = issues
    .filter((i) => i.source === "link")
    .map((i) => i.line);

  async function handleRun() {
    const found = lintAll(html, css);
    setIssues(found);
    setChecked(true);

    // Catat aktivitas debugging ke Supabase (untuk pantauan guru)
    try {
      await fetch("/api/debug-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialId: material.id,
          errorCount: found.length,
        }),
      });
    } catch {
      // Diamkan — jangan ganggu alur belajar bila logging gagal
    }

    // Di mobile, langsung pindah ke tab error agar siswa lihat hasilnya
    if (window.innerWidth < 1024) setMobileTab("error");
  }

  function handleReset() {
    setHtml(material.starterHtml);
    setCss(material.starterCss);
    setIssues([]);
    setChecked(false);
  }

  const errorCount = issues.filter((i) => i.severity === "error").length;

  return (
    <div className="mx-auto flex h-[calc(100vh-57px)] max-w-7xl flex-col px-3 py-3 sm:px-4">
      {/* ====== Bar atas ====== */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href="/student"
            className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm text-gray-600 transition hover:bg-gray-50"
          >
            ← Materi
          </Link>
          <div>
            <h1 className="flex items-center gap-1.5 text-base font-bold text-gray-900 sm:text-lg">
              <span>{material.icon}</span> {material.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowObjectives((s) => !s)}
            className="hidden rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-50 sm:block"
          >
            Tujuan belajar
          </button>
          <button
            onClick={handleReset}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-50"
          >
            Reset
          </button>
          <button
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            Run
          </button>
        </div>
      </div>

      {showObjectives && (
        <div className="mb-3 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-800">
          <p className="mb-1 font-semibold">Tujuan belajar:</p>
          <ul className="list-inside list-disc space-y-0.5">
            {material.objectives.map((o, i) => (
              <li key={i}>{o}</li>
            ))}
          </ul>
        </div>
      )}

      {/* ====== Area panel ======
          Mobile: satu panel per tab.  Desktop (lg): grid 12 kolom. */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
        {/* --- Editor --- */}
        <section
          className={`flex min-h-0 flex-col lg:col-span-5 lg:flex ${
            mobileTab === "code" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="mb-2 flex gap-1">
            {(["css", "html"] as FileTab[]).map((f) => (
              <button
                key={f}
                onClick={() => setFileTab(f)}
                className={`rounded-md px-3 py-1 text-xs font-semibold uppercase transition ${
                  fileTab === f
                    ? "bg-gray-900 text-white"
                    : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                }`}
              >
                {f === "css" ? "style.css" : "index.html"}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1">
            {fileTab === "css" ? (
              <CodeEditor
                value={css}
                onChange={setCss}
                errorLines={cssErrorLines}
                label="style.css"
              />
            ) : (
              <CodeEditor
                value={html}
                onChange={setHtml}
                errorLines={htmlErrorLines}
                label="index.html"
              />
            )}
          </div>
        </section>

        {/* --- Live Preview --- */}
        <section
          className={`flex min-h-0 flex-col lg:col-span-4 lg:flex ${
            mobileTab === "preview" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="mb-2 text-xs font-semibold uppercase text-gray-400">
            Live Preview
          </div>
          <div className="min-h-0 flex-1">
            <LivePreview html={html} css={css} />
          </div>
        </section>

        {/* --- Error + Chatbot --- */}
        <section className="flex min-h-0 flex-col gap-3 lg:col-span-3">
          <div
            className={`min-h-0 lg:flex lg:h-1/2 lg:flex-col ${
              mobileTab === "error" ? "flex h-full flex-col" : "hidden"
            }`}
          >
            <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase text-gray-400">
              <span>Panel Error</span>
              {checked && errorCount > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] text-red-600">
                  {errorCount} error
                </span>
              )}
            </div>
            <div className="min-h-0 flex-1">
              <ErrorPanel issues={issues} checked={checked} />
            </div>
          </div>

          <div
            className={`min-h-0 lg:flex lg:h-1/2 lg:flex-col ${
              mobileTab === "chat" ? "flex h-full flex-col" : "hidden"
            }`}
          >
            <div className="min-h-0 flex-1">
              <ChatbotPanel
                issues={issues}
                html={html}
                css={css}
                materialTitle={material.title}
              />
            </div>
          </div>
        </section>
      </div>

      {/* ====== Tab bar bawah (hanya mobile) ====== */}
      <nav className="mt-3 grid grid-cols-4 gap-1 rounded-xl border border-gray-200 bg-white p-1 lg:hidden">
        {(
          [
            ["code", "Kode", "📝"],
            ["preview", "Hasil", "👁️"],
            ["error", "Error", "🐞"],
            ["chat", "Chat", "🤖"],
          ] as [MobileTab, string, string][]
        ).map(([key, label, icon]) => (
          <button
            key={key}
            onClick={() => setMobileTab(key)}
            className={`relative flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
              mobileTab === key
                ? "bg-brand-50 text-brand-700"
                : "text-gray-500"
            }`}
          >
            <span className="text-base">{icon}</span>
            {label}
            {key === "error" && checked && errorCount > 0 && (
              <span className="absolute -mt-1 ml-5 h-1.5 w-1.5 rounded-full bg-red-500" />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
