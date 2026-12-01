"use client";

import { useRef, useState, useEffect } from "react";
import type { LintIssue } from "@/lib/types";

interface Msg {
  role: "user" | "assistant";
  content: string;
  source?: "ai" | "dataset";
}

export default function ChatbotPanel({
  issues,
  html,
  css,
  materialTitle,
}: {
  issues: LintIssue[];
  html: string;
  css: string;
  materialTitle: string;
}) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hai! Aku CodeGuide. Aku tidak akan memberi kode jadi 😉 — tapi aku akan memberi petunjuk supaya kamu menemukan sendiri perbaikannya. Coba jalankan kodemu, lalu tanyakan errornya ke aku.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          issues,
          html,
          css,
          materialTitle,
        }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.reply ?? "Maaf, terjadi kendala.",
          source: data.source,
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Maaf, aku sedang tidak bisa menjawab." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-2.5">
        <span className="text-lg">🤖</span>
        <div>
          <p className="text-sm font-semibold text-gray-800">
            CodeGuide Chatbot
          </p>
          <p className="text-[11px] text-gray-400">
            Hanya memberi petunjuk, bukan jawaban
          </p>
        </div>
      </div>

      <div className="thin-scroll flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-sm bg-brand-600 text-white"
                  : "rounded-bl-sm bg-gray-100 text-gray-800"
              }`}
            >
              {m.content}
              {m.role === "assistant" && m.source === "dataset" && (
                <span className="mt-1 block text-[10px] font-medium text-amber-600">
                  • dijawab dari dataset (token AI tidak tersedia)
                </span>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-gray-100 px-3.5 py-2 text-sm text-gray-400">
              Sedang berpikir…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-gray-100 p-2.5">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder="Tanya tentang errormu…"
            className="thin-scroll max-h-24 flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
          >
            Kirim
          </button>
        </div>
      </div>
    </div>
  );
}
