/* =====================================================================
 * CodeGuide AI — Dataset / Basis Pengetahuan Hint Debugging CSS
 * ---------------------------------------------------------------------
 * Dataset ini berfungsi dua arah:
 *  1) SUMBER CADANGAN  — ketika token OpenAI habis (atau API gagal),
 *     jawaban diambil dari sini sehingga chatbot tetap berfungsi.
 *  2) GROUNDING AI      — saat API aktif, entri yang relevan diberikan
 *     sebagai konteks ke model agar jawaban tidak mengarang
 *     (mengurangi halusinasi).
 *
 * Semua entri HANYA berisi petunjuk analitis + pertanyaan pancingan,
 * TIDAK berisi kode perbaikan jadi — konsisten dengan prinsip CodeGuide.
 * ===================================================================== */

import type { LintIssue } from "./types";

export interface DatasetEntry {
  id: string;
  rule?: string;          // dipetakan ke kode aturan linter (jika ada)
  keywords: string[];     // untuk pencocokan pertanyaan bebas
  hint: string;           // petunjuk + pertanyaan pancingan (tanpa kode)
}

export const DEBUG_DATASET: DatasetEntry[] = [
  {
    id: "missing-semicolon",
    rule: "missing-semicolon",
    keywords: ["titik koma", "semicolon", "semi colon", "akhir baris"],
    hint: "Setiap deklarasi CSS perlu ditutup sebelum berpindah ke property berikutnya. Coba lihat akhir deklarasi di baris itu—tanda baca apa yang biasanya mengakhiri satu aturan sebelum property selanjutnya?",
  },
  {
    id: "missing-colon",
    rule: "missing-colon",
    keywords: ["titik dua", "colon", "pemisah property"],
    hint: "Perhatikan bagaimana CSS memisahkan nama property dari value-nya. Tanda baca apa yang seharusnya berada tepat di antara keduanya pada baris itu?",
  },
  {
    id: "equals-instead-of-colon",
    rule: "equals-instead-of-colon",
    keywords: ["sama dengan", "=", "equals"],
    hint: "Di baris itu kamu memakai tanda sama dengan. Ingat lagi, di dalam CSS pemisah antara property dan value bukan '='. Tanda apa yang benar?",
  },
  {
    id: "unknown-property",
    rule: "unknown-property",
    keywords: ["property tidak dikenal", "salah ketik", "typo", "nama property"],
    hint: "Nama property di baris itu tidak dikenali browser. Coba eja ulang pelan-pelan—apakah ada huruf yang tertukar, hilang, atau berlebih?",
  },
  {
    id: "empty-value",
    rule: "empty-value",
    keywords: ["value kosong", "nilai kosong"],
    hint: "Property di baris itu belum diberi nilai. Nilai seperti apa yang ingin kamu berikan untuk property tersebut?",
  },
  {
    id: "empty-property",
    rule: "empty-property",
    keywords: ["property kosong"],
    hint: "Ada value tapi nama property-nya kosong. Property apa yang sebenarnya ingin kamu atur di sini?",
  },
  {
    id: "missing-closing-brace",
    rule: "missing-closing-brace",
    keywords: ["kurung kurawal", "kurawal", "brace", "tutup kurung"],
    hint: "Coba hitung kembali jumlah kurung kurawal buka dan tutup. Apakah seimbang? Blok aturan mana yang belum ditutup?",
  },
  {
    id: "extra-closing-brace",
    rule: "extra-closing-brace",
    keywords: ["kurung tutup berlebih", "kurawal berlebih"],
    hint: "Sepertinya ada kurung kurawal tutup yang kelebihan. Telusuri pasangan setiap kurung buka dari atas—di mana pasangannya tidak cocok?",
  },
  {
    id: "empty-selector",
    rule: "empty-selector",
    keywords: ["selector kosong", "blok tanpa selector"],
    hint: "Ada blok { } yang tidak punya selector di depannya. Elemen apa yang ingin kamu beri gaya pada blok itu?",
  },
  {
    id: "invalid-hex-color",
    rule: "invalid-hex-color",
    keywords: ["warna", "hex", "kode warna", "color"],
    hint: "Perhatikan kode warnamu. Berapa jumlah digit yang benar untuk warna heksadesimal, dan karakter apa saja yang boleh dipakai di dalamnya?",
  },
  {
    id: "missing-unit",
    rule: "missing-unit",
    keywords: ["satuan", "unit", "px", "ukuran", "lebar", "tinggi"],
    hint: "Angka ukuran di baris itu belum lengkap. Satuan apa yang biasanya mengikuti angka seperti lebar, tinggi, atau jarak pada CSS?",
  },
  {
    id: "unclosed-comment",
    rule: "unclosed-comment",
    keywords: ["komentar", "comment"],
    hint: "Komentar CSS dibuka dengan /*. Tanda apa yang harus kamu pakai untuk menutupnya?",
  },
  {
    id: "link-missing-href",
    rule: "link-missing-href",
    keywords: ["link", "href", "stylesheet", "menghubungkan", "sambung file"],
    hint: "Tag <link>-mu sudah ada, tapi bagaimana browser tahu file CSS mana yang dituju? Atribut apa yang menyimpan alamat file CSS tersebut?",
  },
  {
    id: "link-wrong-rel",
    rule: "link-wrong-rel",
    keywords: ["rel", "stylesheet", "link"],
    hint: "Perhatikan atribut rel pada tag <link>. Nilai apa yang menandakan bahwa file yang ditautkan adalah sebuah stylesheet?",
  },
  {
    id: "no-css-link",
    rule: "no-css-link",
    keywords: ["css tidak muncul", "warna tidak muncul", "gaya tidak jalan", "tidak tersambung"],
    hint: "CSS-mu sepertinya belum tersambung ke HTML. Tag apa yang biasanya diletakkan di dalam <head> untuk memanggil file style.css?",
  },

  // --- Entri konsep (saat tidak ada error spesifik atau pertanyaan umum) ---
  {
    id: "konsep-property-value",
    keywords: ["property", "value", "aturan css", "cara menulis css"],
    hint: "Satu aturan CSS terdiri dari property (apa yang diatur) dan value (nilainya), dipisah titik dua dan ditutup titik koma. Coba cek apakah tiap barismu sudah mengikuti pola itu.",
  },
  {
    id: "konsep-selector",
    keywords: ["selector", "class", "id", "mentarget", "titik", "pagar"],
    hint: "Selector menentukan elemen mana yang terkena aturan. Ingat kembali penanda untuk class dan untuk id—apakah selector-mu sudah memakai tanda yang tepat?",
  },
  {
    id: "konsep-debugging",
    keywords: ["error", "debug", "salah", "rusak", "kenapa", "tidak jalan"],
    hint: "Mulai dari pesan di panel error: baca jenis kesalahan dan nomor barisnya, buka baris itu, lalu bandingkan dengan aturan penulisan yang benar. Bagian mana yang menurutmu tidak sesuai?",
  },
];

// Deteksi apakah siswa meminta kode jadi (harus ditolak secara halus)
const ASK_CODE_RE =
  /\b(benerin|betulin|koreksi)\b|(kasih|beri|berikan|tulis(kan)?|buat(kan)?|minta|mau|kirim).{0,20}(kode|jawaban)|(kode|jawaban).{0,20}(jadi|benar|lengkap|langsung)/i;

/**
 * Ambil entri dataset yang paling relevan dengan error & pertanyaan.
 * Dipakai untuk GROUNDING (konteks ke AI) maupun jawaban cadangan.
 */
export function retrieveEntries(
  issues: LintIssue[],
  message: string,
  limit = 3
): DatasetEntry[] {
  const result: DatasetEntry[] = [];
  const seen = new Set<string>();

  // 1) Cocokkan dengan aturan dari error yang terdeteksi (prioritas utama)
  for (const issue of issues) {
    const entry = DEBUG_DATASET.find((e) => e.rule === issue.rule);
    if (entry && !seen.has(entry.id)) {
      result.push(entry);
      seen.add(entry.id);
    }
    if (result.length >= limit) return result;
  }

  // 2) Cocokkan dengan kata kunci pada pertanyaan siswa
  const msg = (message || "").toLowerCase();
  for (const entry of DEBUG_DATASET) {
    if (seen.has(entry.id)) continue;
    if (entry.keywords.some((k) => msg.includes(k))) {
      result.push(entry);
      seen.add(entry.id);
    }
    if (result.length >= limit) break;
  }

  return result;
}

/**
 * Susun jawaban CADANGAN sepenuhnya dari dataset (tanpa AI).
 * Dipakai ketika token OpenAI habis / API gagal.
 */
export function datasetAnswer(issues: LintIssue[], message: string): string {
  if (ASK_CODE_RE.test(message || "")) {
    const line = issues[0]?.line;
    return (
      "Aku tidak boleh memberi kode jadi ya 😊 — tapi aku bantu dengan petunjuk. " +
      (line
        ? `Mulai dari baris ${line}: baca jenis errornya di panel, lalu tebak bagian mana yang kurang.`
        : "Jalankan dulu kodemu, lalu kita telusuri errornya satu per satu.")
    );
  }

  const entries = retrieveEntries(issues, message, 1);

  if (entries.length === 0 && issues.length === 0) {
    return "Belum ada error yang terdeteksi. Sudah menekan tombol Run? Kalau sudah dan tetap bersih, bandingkan tampilannya dengan yang kamu harapkan.";
  }

  const entry = entries[0] ?? DEBUG_DATASET.find((e) => e.id === "konsep-debugging")!;
  const first = issues[0];
  const more =
    issues.length > 1
      ? ` Setelah itu masih ada ${issues.length - 1} masalah lain—kita selesaikan satu per satu ya.`
      : "";

  return first
    ? `Mari mulai dari baris ${first.line}. ${entry.hint}${more}`
    : entry.hint;
}
