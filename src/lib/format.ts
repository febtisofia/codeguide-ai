// Format menit menjadi teks singkat untuk dashboard guru.
// Menerima number/string (kolom numeric dari Supabase bisa berupa string).
export function formatMinutes(
  v: number | string | null | undefined
): string {
  if (v === null || v === undefined || v === "") return "—";
  const n = Number(v);
  if (!Number.isFinite(n)) return "—";
  if (n < 1) return "< 1 mnt";
  if (n < 60) {
    return `${Number.isInteger(n) ? n : n.toFixed(1).replace(".", ",")} mnt`;
  }
  const total = Math.round(n);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} j ${m} mnt` : `${h} j`;
}
