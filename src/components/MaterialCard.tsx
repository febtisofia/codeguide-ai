"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Material } from "@/lib/types";

// Warna aksen tiap kartu (class ditulis lengkap agar terbaca Tailwind)
const ACCENTS = [
  { bar: "from-blue-500 to-indigo-500", chip: "bg-blue-50 ring-blue-100", num: "text-blue-600" },
  { bar: "from-rose-500 to-orange-400", chip: "bg-rose-50 ring-rose-100", num: "text-rose-600" },
  { bar: "from-emerald-500 to-teal-400", chip: "bg-emerald-50 ring-emerald-100", num: "text-emerald-600" },
  { bar: "from-violet-500 to-fuchsia-500", chip: "bg-violet-50 ring-violet-100", num: "text-violet-600" },
];

// Ubah berbagai bentuk link YouTube menjadi URL embed. null jika bukan YouTube.
function toYoutubeEmbed(url?: string): string | null {
  if (!url || !url.trim()) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else {
        const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
        if (m) id = m[2];
      }
    }
    if (!id || !/^[\w-]{6,20}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
  } catch {
    return null;
  }
}

export default function MaterialCard({
  material,
  index = 0,
}: {
  material: Material;
  index?: number;
}) {
  const accent = ACCENTS[index % ACCENTS.length];
  const [open, setOpen] = useState(false);
  const href = `/student/playground/${material.id}`;
  const { lesson } = material;
  const videoEmbed = toYoutubeEmbed(lesson.videoUrl);

  // Kunci scroll halaman & tutup dengan tombol Esc saat modal terbuka
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div
        style={{ animationDelay: `${index * 80}ms` }}
        className="group relative flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-600/10 sm:p-5"
      >
        <div
          className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accent.bar}`}
        />
        <span
          className={`absolute right-4 top-4 text-xs font-bold tabular-nums ${accent.num} opacity-60`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="mb-3 mt-1 flex items-center gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ring-1 transition group-hover:scale-110 ${accent.chip}`}
          >
            {material.icon}
          </div>
          <div className="min-w-0 pr-6">
            <h3 className="text-base font-bold leading-snug text-gray-900">
              {material.title}
            </h3>
            <p className={`text-xs font-semibold ${accent.num}`}>
              {material.subtitle}
            </p>
          </div>
        </div>
        <p className="flex-1 text-sm leading-relaxed text-gray-500">
          {material.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link
            href={href}
            className="group inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/30 transition hover:bg-brand-700 active:scale-95 sm:flex-none"
          >
            Mulai belajar
            <Arrow />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex flex-1 items-center justify-center rounded-lg border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-100 sm:flex-none"
          >
            Detail
          </button>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/50 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Detail materi ${material.title}`}
        >
          <div
            className="flex max-h-[90dvh] w-full animate-sheet-up flex-col rounded-t-3xl bg-white shadow-xl sm:max-w-lg sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start gap-3 border-b border-gray-100 p-4 sm:p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl">
                {material.icon}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold leading-snug text-gray-900">
                  {material.title}
                </h2>
                <p className="text-xs font-medium text-brand-600">
                  Materi singkat
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {/* Isi (bisa di-scroll) */}
            <div className="thin-scroll flex-1 overflow-y-auto p-4 sm:p-5">
              <p className="text-sm leading-relaxed text-gray-700">
                {lesson.intro}
              </p>

              {videoEmbed && (
                <div className="mt-4">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Video pembelajaran
                  </p>
                  <div className="aspect-video w-full overflow-hidden rounded-xl bg-gray-900 shadow-sm ring-1 ring-gray-200">
                    <iframe
                      src={videoEmbed}
                      title={`Video ${material.title}`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="h-full w-full border-0"
                    />
                  </div>
                  <a
                    href={lesson.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block text-xs font-medium text-brand-600 hover:underline"
                  >
                    Buka di YouTube ↗
                  </a>
                </div>
              )}

              <ul className="mt-4 space-y-3">
                {lesson.points.map((p, i) => (
                  <li key={p.title} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                      {i + 1}
                    </span>
                    <div className="min-w-0 text-sm leading-relaxed">
                      <p className="font-semibold text-gray-900">{p.title}</p>
                      <p className="text-gray-600">{p.text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="mb-1.5 mt-5 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Contoh
              </p>
              <pre className="thin-scroll overflow-x-auto rounded-xl bg-gray-900 p-3 font-mono text-xs leading-relaxed text-gray-100 sm:text-sm">
                <code>{lesson.example}</code>
              </pre>

              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
                <span className="font-semibold">💡 Tips: </span>
                {lesson.tip}
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-2 border-t border-gray-100 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:flex-none"
              >
                Tutup
              </button>
              <Link
                href={href}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Mulai belajar
                <Arrow />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}