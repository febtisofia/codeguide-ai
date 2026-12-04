"use client";

import { useMemo, useState } from "react";
import TimeAgo from "./TimeAgo";
import { MATERIALS } from "@/lib/materials";
import { formatMinutes } from "@/lib/format";
import type { StudentActivity, MaterialActivity } from "@/lib/types";

const TOTAL_MATERIALS = MATERIALS.length;

export default function TeacherTable({
  students,
  breakdown,
}: {
  students: StudentActivity[];
  breakdown: MaterialActivity[];
}) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");

  // Saring siswa berdasarkan nama (tidak peka huruf besar/kecil)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      (s.full_name || "(tanpa nama)").toLowerCase().includes(q)
    );
  }, [students, query]);

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Rincian materi milik seorang siswa
  function detailsFor(studentId: string): MaterialActivity[] {
    return breakdown.filter((b) => b.student_id === studentId);
  }

  if (students.length === 0) {
    return (
      <p className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-400">
        Belum ada siswa terdaftar.
      </p>
    );
  }

  const searchBar = (
    <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        >
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path
            d="M20 20l-3.5-3.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama siswa..."
          aria-label="Cari nama siswa"
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
      <p className="text-xs font-medium text-gray-400">
        {query.trim()
          ? `${filtered.length} dari ${students.length} siswa`
          : `${students.length} siswa`}
      </p>
    </div>
  );

  if (filtered.length === 0) {
    return (
      <>
        {searchBar}
        <p className="mt-4 rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-400">
          Tidak ada siswa dengan nama &ldquo;{query.trim()}&rdquo;.
        </p>
      </>
    );
  }

  return (
    <>
      {searchBar}

      {/* ==== Tabel (desktop) ==== */}
      <div className="mt-4 hidden overflow-hidden rounded-2xl border border-gray-200 bg-white sm:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Nama Siswa</th>
              <th className="px-3 py-3 text-center font-semibold">Uji Coba</th>
              <th className="px-3 py-3 font-semibold">Materi Selesai</th>
              <th className="px-3 py-3 font-semibold">Rata-rata Waktu</th>
              <th className="px-5 py-3 font-semibold">Terakhir Aktif</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((s) => (
              <RowGroup
                key={s.student_id}
                student={s}
                isOpen={open.has(s.student_id)}
                details={detailsFor(s.student_id)}
                onToggle={() => toggle(s.student_id)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* ==== Kartu (mobile) ==== */}
      <div className="mt-4 space-y-3 sm:hidden">
        {filtered.map((s) => {
          const isOpen = open.has(s.student_id);
          const solved = s.solved_count ?? 0;
          return (
            <div
              key={s.student_id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <button
                onClick={() => toggle(s.student_id)}
                className="w-full p-4 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-800">
                      {s.full_name || "(tanpa nama)"}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Terakhir aktif: <TimeAgo iso={s.last_active} />
                    </p>
                  </div>
                  <Chevron open={isOpen} />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <MiniStat label="Uji coba" value={`${s.total_debugs}×`} />
                  <MiniStat
                    label="Selesai"
                    value={`${solved}/${TOTAL_MATERIALS}`}
                  />
                  <MiniStat
                    label="Rata-rata"
                    value={formatMinutes(s.avg_minutes)}
                  />
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-gray-100 bg-gray-50 p-3">
                  <Detail details={detailsFor(s.student_id)} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

function RowGroup({
  student,
  isOpen,
  details,
  onToggle,
}: {
  student: StudentActivity;
  isOpen: boolean;
  details: MaterialActivity[];
  onToggle: () => void;
}) {
  const solved = student.solved_count ?? 0;
  const pct = Math.round((solved / TOTAL_MATERIALS) * 100);
  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer hover:bg-gray-50">
        <td className="px-5 py-3 font-medium text-gray-800">
          <span className="inline-flex items-center gap-2">
            <Chevron open={isOpen} />
            {student.full_name || "(tanpa nama)"}
          </span>
        </td>
        <td className="px-3 py-3 text-center">
          <span className="inline-flex min-w-[2rem] items-center justify-center rounded-full bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand-700">
            {student.total_debugs}×
          </span>
        </td>
        <td className="px-3 py-3">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-sm font-semibold tabular-nums text-gray-700">
              {solved}/{TOTAL_MATERIALS}
            </span>
          </div>
        </td>
        <td className="px-3 py-3 text-gray-700">
          {formatMinutes(student.avg_minutes)}
        </td>
        <td className="px-5 py-3">
          <TimeAgo iso={student.last_active} />
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-gray-50/60">
          <td colSpan={5} className="px-5 py-3">
            <Detail details={details} />
          </td>
        </tr>
      )}
    </>
  );
}

// Rincian per materi: semua materi ditampilkan beserta statusnya
function Detail({ details }: { details: MaterialActivity[] }) {
  return (
    <div className="space-y-2">
      <p className="mb-1 text-xs font-semibold uppercase text-gray-400">
        Rincian per materi
      </p>
      {MATERIALS.map((m) => {
        const d = details.find((x) => x.material_id === m.id);
        const status: "none" | "progress" | "done" = !d
          ? "none"
          : d.solved_at
          ? "done"
          : "progress";

        return (
          <div
            key={m.id}
            className="rounded-lg bg-white px-3 py-2.5 ring-1 ring-gray-100"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-gray-800">
                {m.icon} {m.title}
              </span>
              <StatusBadge status={status} />
            </div>

            {d && (
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:grid-cols-4">
                <Metric label="Uji coba" value={`${d.total_debugs}×`} />
                <Metric
                  label="Berhasil di"
                  value={
                    d.attempts_to_solve
                      ? `uji coba ke-${d.attempts_to_solve}`
                      : "—"
                  }
                />
                <Metric
                  label="Waktu selesai"
                  value={formatMinutes(d.minutes_to_solve)}
                />
                <Metric
                  label="Terakhir aktif"
                  value={<TimeAgo iso={d.last_active} />}
                />
              </dl>
            )}
          </div>
        );
      })}
    </div>
  );
}

function StatusBadge({ status }: { status: "none" | "progress" | "done" }) {
  const map = {
    done: { text: "✓ Selesai", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    progress: { text: "Belum selesai", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
    none: { text: "Belum dicoba", cls: "bg-gray-100 text-gray-500 ring-gray-200" },
  }[status];
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${map.cls}`}
    >
      {map.text}
    </span>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-gray-400">{label}</dt>
      <dd className="font-semibold text-gray-700">{value}</dd>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 px-2 py-1.5">
      <p className="text-sm font-bold text-gray-800">{value}</p>
      <p className="text-[11px] text-gray-400">{label}</p>
    </div>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 text-gray-400 transition-transform ${
        open ? "rotate-90" : ""
      }`}
    >
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
