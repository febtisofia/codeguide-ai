"use client";

// Menampilkan waktu relatif ("5 menit lalu") dari sebuah timestamp ISO.
export default function TimeAgo({ iso }: { iso: string | null }) {
  if (!iso) return <span className="text-gray-400">Belum pernah</span>;

  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const mins = Math.floor(diff / 60000);

  let label: string;
  if (mins < 1) label = "Baru saja";
  else if (mins < 60) label = `${mins} menit lalu`;
  else if (mins < 1440) label = `${Math.floor(mins / 60)} jam lalu`;
  else label = `${Math.floor(mins / 1440)} hari lalu`;

  const full = new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <span title={full} className="text-gray-600">
      {label}
    </span>
  );
}
