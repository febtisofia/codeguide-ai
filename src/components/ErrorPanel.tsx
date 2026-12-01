"use client";

import type { LintIssue } from "@/lib/types";

export default function ErrorPanel({
  issues,
  checked,
}: {
  issues: LintIssue[];
  checked: boolean;
}) {
  if (!checked) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-400">
        Tekan <span className="mx-1 font-semibold text-gray-600">Run</span> untuk
        menjalankan kode & mengecek error.
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <div>
          <div className="text-2xl">✅</div>
          <p className="mt-1 text-sm font-semibold text-green-700">
            Tidak ada error terdeteksi!
          </p>
          <p className="text-xs text-green-600">Kerja bagus, lanjutkan!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="thin-scroll h-full overflow-y-auto rounded-xl border border-gray-200 bg-white">
      <div className="sticky top-0 border-b border-gray-100 bg-white px-4 py-2 text-xs font-semibold text-gray-500">
        {issues.length} masalah ditemukan
      </div>
      <ul className="divide-y divide-gray-100">
        {issues.map((issue, i) => (
          <li key={i} className="flex gap-3 px-4 py-3">
            <span
              className={`mt-0.5 inline-flex h-5 shrink-0 items-center rounded px-1.5 text-[10px] font-bold uppercase ${
                issue.severity === "error"
                  ? "bg-red-100 text-red-600"
                  : "bg-amber-100 text-amber-600"
              }`}
            >
              {issue.severity === "error" ? "Error" : "Warning"}
            </span>
            <div className="min-w-0">
              <p className="text-sm text-gray-800">{issue.message}</p>
              <p className="mt-0.5 font-mono text-xs text-gray-400">
                {issue.source === "link" ? "HTML" : issue.source.toUpperCase()} ·
                baris {issue.line} · {issue.rule}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
