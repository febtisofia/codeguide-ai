"use client";

import { useMemo, useState } from "react";
import TimeAgo from "./TimeAgo";
import { MATERIALS } from "@/lib/materials";
import type { StudentActivity, MaterialActivity } from "@/lib/types";

function materialTitle(id: string): string {
  const m = MATERIALS.find((x) => x.id === id);
  return m ? `${m.icon} ${m.title}` : id;
}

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

  // Kelompokkan rincian materi per siswa (urut terbanyak)
  function detailsFor(studentId: string): MaterialActivity[] {
    return breakdown
      .filter((b) => b.student_id === studentId)
      .sort((a, b) => b.total_debugs - a.total_debugs);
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
              <th className="px-5 py-3 text-center font-semibold">
                Jumlah Debugging
              </th>
              <th className="px-5 py-3 font-semibold">Terakhir Aktif</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((s) => {
              const isOpen = open.has(s.student_id);
              const details = detailsFor(s.student_id);
              return (
                <RowGroup
                  key={s.student_id}
                  student={s}
                  isOpen={isOpen}
                  details={details}
                  onToggle={() => toggle(s.student_id)}
                />
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ==== Kartu (mobile) ==== */}
      <div className="mt-4 space-y-3 sm:hidden">
        {filtered.map((s) => {
          const isOpen = open.has(s.student_id);
          const details = detailsFor(s.student_id);
          return (
            <div
              key={s.student_id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <button
                onClick={() => toggle(s.student_id)}
                className="flex w-full items-center justify-between p-4 text-left"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {s.full_name || "(tanpa nama)"}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    Terakhir aktif: <TimeAgo iso={s.last_active} />
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand-700">
                    {s.total_debugs}×
                  </span>
                  <Chevron open={isOpen} />
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-gray-100 bg-gray-50 p-3">
                  <Detail details={details} />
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
  return (
    <>
      <tr
        onClick={onToggle}
        className="cursor-pointer hover:bg-gray-50"
      >
        <td className="px-5 py-3 font-medium text-gray-800">
          <span className="inline-flex items-center gap-2">
            <Chevron open={isOpen} />
            {student.full_name || "(tanpa nama)"}
          </span>
        </td>
        <td className="px-5 py-3 text-center">
          <span className="inline-flex min-w-[2rem] items-center justify-center rounded-full bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand-700">
            {student.total_debugs}
          </span>
        </td>
        <td className="px-5 py-3">
          <TimeAgo iso={student.last_active} />
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-gray-50/60">
          <td colSpan={3} className="px-5 py-3">
            <Detail details={details} />
          </td>
        </tr>
      )}
    </>
  );
}

function Detail({ details }: { details: MaterialActivity[] }) {
  if (details.length === 0) {
    return (
      <p className="text-xs text-gray-400">
        Belum ada aktivitas debugging pada materi apa pun.
      </p>
    );
  }
  return (
    <div className="space-y-1.5">
      <p className="mb-1 text-xs font-semibold uppercase text-gray-400">
        Rincian per materi
      </p>
      {details.map((d) => (
        <div
          key={d.material_id}
          className="flex items-center justify-between rounded-lg bg-white px-3 py-2 ring-1 ring-gray-100"
        >
          <span className="text-sm text-gray-700">
            {materialTitle(d.material_id)}
          </span>
          <span className="flex items-center gap-3">
            <span className="text-xs text-gray-400">
              <TimeAgo iso={d.last_active} />
            </span>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
              {d.total_debugs}×
            </span>
          </span>
        </div>
      ))}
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