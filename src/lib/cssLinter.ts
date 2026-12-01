/* =====================================================================
 * CodeGuide AI — Mesin linter CSS sederhana (buatan sendiri)
 * ---------------------------------------------------------------------
 * CSS tidak melempar "error per baris" seperti JavaScript. Supaya siswa
 * tetap dapat umpan balik seperti panel error di code editor sungguhan,
 * file ini mendeteksi kesalahan-kesalahan yang PALING SERING terjadi saat
 * belajar CSS, lengkap dengan nomor baris:
 *
 *   1. Kurung kurawal { } tidak seimbang
 *   2. Lupa titik dua ( : ) pada deklarasi
 *   3. Lupa titik koma ( ; ) di akhir deklarasi
 *   4. Value kosong (misal:  color: ; )
 *   5. Nama property salah ketik (mis. "colr", "widht")
 *   6. Komentar  tidak ditutup
 *   7. Selector kosong / blok kosong
 *
 * Selain itu ada pemeriksa penghubungan file HTML <-> CSS (lihat lintLink).
 * ===================================================================== */

import type { LintIssue } from "./types";

// Daftar property CSS yang umum dipelajari. Dipakai untuk mendeteksi
// kemungkinan salah ketik. Tidak lengkap 100%, tapi cukup untuk pemula.
const KNOWN_PROPERTIES = new Set([
  "color", "background", "background-color", "background-image", "background-size",
  "background-position", "background-repeat", "font", "font-size", "font-family",
  "font-weight", "font-style", "line-height", "letter-spacing", "text-align",
  "text-decoration", "text-transform", "text-shadow", "width", "height",
  "min-width", "max-width", "min-height", "max-height", "margin", "margin-top",
  "margin-right", "margin-bottom", "margin-left", "padding", "padding-top",
  "padding-right", "padding-bottom", "padding-left", "border", "border-top",
  "border-right", "border-bottom", "border-left", "border-color", "border-width",
  "border-style", "border-radius", "box-shadow", "box-sizing", "display",
  "position", "top", "right", "bottom", "left", "float", "clear", "overflow",
  "overflow-x", "overflow-y", "z-index", "opacity", "visibility", "flex",
  "flex-direction", "flex-wrap", "flex-grow", "flex-shrink", "flex-basis",
  "justify-content", "align-items", "align-self", "align-content", "gap",
  "grid", "grid-template-columns", "grid-template-rows", "grid-gap", "grid-column",
  "grid-row", "order", "cursor", "list-style", "list-style-type", "content",
  "transition", "transform", "animation", "white-space", "vertical-align",
  "object-fit", "filter", "outline", "word-break", "word-wrap", "inset",
]);

// Property yang value-nya butuh satuan (px, %, em, dll) jika berupa angka.
const LENGTH_PROPERTIES = new Set([
  "width", "height", "min-width", "max-width", "min-height", "max-height",
  "margin", "margin-top", "margin-right", "margin-bottom", "margin-left",
  "padding", "padding-top", "padding-right", "padding-bottom", "padding-left",
  "font-size", "border-width", "border-radius", "top", "right", "bottom",
  "left", "letter-spacing",
]);

// Hitung nomor baris (1-based) untuk sebuah indeks karakter.
function lineAt(text: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) {
    if (text[i] === "\n") line++;
  }
  return line;
}

/**
 * Linter utama untuk kode CSS.
 */
export function lintCss(css: string): LintIssue[] {
  const issues: LintIssue[] = [];
  if (!css.trim()) return issues;

  // ---- 1. Deteksi komentar tidak ditutup ----
  const openComment = css.lastIndexOf("/*");
  const closeComment = css.lastIndexOf("*/");
  if (openComment !== -1 && openComment > closeComment) {
    issues.push({
      line: lineAt(css, openComment),
      column: 1,
      rule: "unclosed-comment",
      severity: "error",
      message: "Komentar dibuka dengan /* tetapi belum ditutup dengan */.",
      source: "css",
    });
  }

  // Versi CSS tanpa isi komentar (diganti spasi agar indeks baris tetap sama).
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (m) =>
    m.replace(/[^\n]/g, " ")
  );

  // ---- 2. Deteksi kurung kurawal tidak seimbang ----
  let depth = 0;
  let firstStray = -1;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth < 0 && firstStray === -1) firstStray = i;
    }
  }
  if (depth > 0) {
    issues.push({
      line: lineAt(clean, clean.lastIndexOf("{")),
      column: 1,
      rule: "missing-closing-brace",
      severity: "error",
      message: `Ada ${depth} kurung kurawal "{" yang belum ditutup dengan "}".`,
      source: "css",
    });
  } else if (depth < 0 && firstStray !== -1) {
    issues.push({
      line: lineAt(clean, firstStray),
      column: 1,
      rule: "extra-closing-brace",
      severity: "error",
      message: 'Ada kurung kurawal "}" berlebih yang tidak punya pasangan "{".',
      source: "css",
    });
  }

  // ---- 3. Telusuri tiap blok aturan (selector { ... }) ----
  // Hanya jalan bila brace sudah seimbang, supaya hasil stabil.
  if (depth === 0 && firstStray === -1) {
    const blockRe = /([^{}]*)\{([^{}]*)\}/g;
    let match: RegExpExecArray | null;
    while ((match = blockRe.exec(clean)) !== null) {
      const selector = match[1].trim();
      const body = match[2];
      const bodyStart = match.index + match[1].length + 1;

      // Selector kosong
      if (!selector) {
        issues.push({
          line: lineAt(clean, match.index + match[1].length),
          column: 1,
          rule: "empty-selector",
          severity: "warning",
          message: "Ada blok { } tanpa selector di depannya.",
          source: "css",
        });
      }

      lintDeclarations(clean, body, bodyStart, issues);
    }
  }

  // Urutkan berdasarkan nomor baris agar rapi di panel.
  return issues.sort((a, b) => a.line - b.line);
}

/**
 * Periksa isi sebuah blok deklarasi: setiap baris harus `property: value;`.
 */
function lintDeclarations(
  full: string,
  body: string,
  bodyStart: number,
  issues: LintIssue[]
) {
  // Pecah berdasarkan titik koma, tapi tetap simpan posisi untuk nomor baris.
  const segments: { text: string; start: number }[] = [];
  let last = 0;
  for (let i = 0; i < body.length; i++) {
    if (body[i] === ";") {
      segments.push({ text: body.slice(last, i), start: bodyStart + last });
      last = i + 1;
    }
  }
  // Sisa setelah titik koma terakhir (deklarasi tanpa ; sebelum tanda } )
  const tail = body.slice(last);
  if (tail.trim()) {
    segments.push({ text: tail, start: bodyStart + last });
    // Jika sisa ini mengandung `:` berarti deklarasi lupa titik koma.
    if (tail.includes(":")) {
      issues.push({
        line: lineAt(full, bodyStart + last + firstNonSpace(tail)),
        column: 1,
        rule: "missing-semicolon",
        severity: "warning",
        message: "Deklarasi terakhir sepertinya lupa diberi titik koma ( ; ).",
        source: "css",
      });
    }
  }

  for (const seg of segments) {
    const raw = seg.text;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const lineNo = lineAt(full, seg.start + firstNonSpace(raw));

    // Tidak ada titik dua -> bukan deklarasi valid
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) {
      // Kasus khusus: pakai "=" padahal harusnya ":"
      if (trimmed.includes("=")) {
        issues.push({
          line: lineNo,
          column: 1,
          rule: "equals-instead-of-colon",
          severity: "error",
          message: `Deklarasi "${short(trimmed)}" memakai tanda sama dengan ( = ). Di CSS, pakai titik dua ( : ).`,
          source: "css",
        });
        continue;
      }
      issues.push({
        line: lineNo,
        column: 1,
        rule: "missing-colon",
        severity: "error",
        message: `Deklarasi "${short(trimmed)}" tidak punya titik dua ( : ) antara property dan value.`,
        source: "css",
      });
      continue;
    }

    const property = trimmed.slice(0, colonIdx).trim().toLowerCase();
    const value = trimmed.slice(colonIdx + 1).trim();

    // Lupa titik koma di tengah blok: value "menelan" deklarasi berikutnya
    // (mis.  padding: 16px<newline>border-radius: 8px ).
    const swallowed = value.match(/\n\s*(--)?[a-zA-Z-]+\s*:/);
    if (swallowed) {
      issues.push({
        line: lineNo,
        column: 1,
        rule: "missing-semicolon",
        severity: "warning",
        message: `Deklarasi "${property}" sepertinya lupa titik koma ( ; ) di akhirnya.`,
        source: "css",
      });
      continue;
    }

    // Value kosong
    if (!value) {
      issues.push({
        line: lineNo,
        column: 1,
        rule: "empty-value",
        severity: "error",
        message: `Property "${property}" belum diberi value.`,
        source: "css",
      });
      continue;
    }

    // Property kosong (mis. ": red;")
    if (!property) {
      issues.push({
        line: lineNo,
        column: 1,
        rule: "empty-property",
        severity: "error",
        message: "Ada value tapi nama property-nya kosong.",
        source: "css",
      });
      continue;
    }

    // Nama property kemungkinan salah ketik (abaikan custom property --x)
    if (!property.startsWith("--") && !KNOWN_PROPERTIES.has(property)) {
      issues.push({
        line: lineNo,
        column: 1,
        rule: "unknown-property",
        severity: "warning",
        message: `Property "${property}" tidak dikenali. Mungkin salah ketik?`,
        source: "css",
      });
    }

    // Kode warna hex yang salah (bukan 3, 4, 6, atau 8 digit heksadesimal)
    const hexMatches = value.match(/#[0-9a-zA-Z]+/g);
    if (hexMatches) {
      for (const hex of hexMatches) {
        const digits = hex.slice(1);
        const validLen = [3, 4, 6, 8].includes(digits.length);
        const validChars = /^[0-9a-fA-F]+$/.test(digits);
        if (!validLen || !validChars) {
          issues.push({
            line: lineNo,
            column: 1,
            rule: "invalid-hex-color",
            severity: "warning",
            message: `Kode warna "${hex}" sepertinya salah. Hex warna berisi 3 atau 6 digit 0-9/a-f, mis. #ff0000.`,
            source: "css",
          });
        }
      }
    }

    // Lupa satuan pada ukuran (mis. width: 100; seharusnya 100px)
    if (LENGTH_PROPERTIES.has(property) && /^-?\d+(\.\d+)?$/.test(value) && value !== "0") {
      issues.push({
        line: lineNo,
        column: 1,
        rule: "missing-unit",
        severity: "warning",
        message: `Value "${value}" pada "${property}" belum ada satuan. Tambahkan satuan seperti px, %, atau em.`,
        source: "css",
      });
    }
  }
}

function firstNonSpace(s: string): number {
  const m = s.match(/\S/);
  return m ? (m.index ?? 0) : 0;
}

function short(s: string): string {
  return s.length > 30 ? s.slice(0, 30) + "…" : s;
}

/* =====================================================================
 * Pemeriksa penghubungan file HTML <-> CSS
 * Materi "cara menghubungkan HTML dan CSS" sering salah di sini.
 * ===================================================================== */
export function lintLink(html: string): LintIssue[] {
  const issues: LintIssue[] = [];
  if (!html.trim()) return issues;

  const hasLinkTag = /<link[^>]*rel=["']?stylesheet["']?[^>]*>/i.test(html);
  const hasStyleTag = /<style[\s>]/i.test(html);
  const linkTagMatch = html.match(/<link[^>]*>/i);

  // Ada <link> tapi tanpa atribut href
  if (linkTagMatch && !/href=/i.test(linkTagMatch[0])) {
    issues.push({
      line: lineAt(html, html.indexOf(linkTagMatch[0])),
      column: 1,
      rule: "link-missing-href",
      severity: "error",
      message: 'Tag <link> belum punya atribut href="..." yang menunjuk ke file CSS.',
      source: "link",
    });
  }

  // Ada <link> tapi rel bukan stylesheet
  if (linkTagMatch && !/rel=["']?stylesheet/i.test(linkTagMatch[0])) {
    issues.push({
      line: lineAt(html, html.indexOf(linkTagMatch[0])),
      column: 1,
      rule: "link-wrong-rel",
      severity: "warning",
      message: 'Tag <link> untuk CSS wajib memakai rel="stylesheet".',
      source: "link",
    });
  }

  // Tidak ada cara menghubungkan CSS sama sekali
  if (!hasLinkTag && !hasStyleTag && !linkTagMatch) {
    issues.push({
      line: 1,
      column: 1,
      rule: "no-css-link",
      severity: "warning",
      message:
        'Belum ada <link rel="stylesheet" href="style.css"> di dalam <head>. CSS tidak akan terbaca.',
      source: "link",
    });
  }

  return issues;
}

/**
 * Gabungan semua pemeriksaan untuk dipakai di UI.
 */
export function lintAll(html: string, css: string): LintIssue[] {
  return [...lintLink(html), ...lintCss(css)].sort((a, b) => {
    if (a.source !== b.source) return a.source === "link" ? -1 : 1;
    return a.line - b.line;
  });
}
