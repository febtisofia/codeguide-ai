import { NextResponse } from "next/server";
import type { LintIssue } from "@/lib/types";
import { retrieveEntries, datasetAnswer } from "@/lib/debugDataset";

/* =====================================================================
 * Chatbot CodeGuide — HANYA memberi petunjuk (hint) & pertanyaan pancingan.
 * DILARANG memberi kode perbaikan jadi.
 *
 * Alur ketersediaan token:
 *   1. Jika token OpenAI masih ada -> AI menjawab, DIGROUNDING ke dataset
 *      agar tidak mengarang (anti-halusinasi).
 *   2. Jika token habis / API gagal -> DATASET lokal yang menjawab.
 *
 * Catatan: OpenAI tidak menyediakan cek saldo token secara langsung,
 * sehingga "ketersediaan" dideteksi dari respons API (error 429 /
 * insufficient_quota). Begitu terdeteksi habis, status diingat sementara
 * agar permintaan berikutnya langsung memakai dataset tanpa memanggil API.
 * ===================================================================== */

const SYSTEM_PROMPT = `Kamu adalah "CodeGuide", asisten belajar debugging CSS untuk siswa pemula di Indonesia.

ATURAN MUTLAK (tidak boleh dilanggar):
1. JANGAN PERNAH menuliskan kode perbaikan, potongan kode jadi, atau baris CSS/HTML yang sudah benar. Dilarang menulis blok kode.
2. Hanya boleh memberi PETUNJUK (hint) dan PERTANYAAN PANCINGAN agar siswa menemukan sendiri jawabannya.
3. Jawablah HANYA berdasarkan "DAFTAR ERROR" dan "BASIS PENGETAHUAN" yang diberikan di bawah. Jika informasi tidak ada di sana, arahkan siswa membaca panel error; JANGAN mengarang atau menebak hal di luar konteks.
4. Boleh menyebut konsep dan menunjuk NOMOR BARIS yang bermasalah, tapi TIDAK boleh menuliskan versi benarnya.
5. FORMAT JAWABAN (wajib): MAKSIMAL 3 KALIMAT PENDEK dalam satu paragraf. Langsung ke inti: jangan membuka dengan sapaan atau pengakuan ("Aku mengerti...", "Baik..."), dan jangan menutup dengan kalimat penyemangat.
6. Jika ada lebih dari satu error, bahas HANYA SATU error (yang paling atas) dan ajak siswa bertanya lagi tentang error lainnya setelah itu selesai.
7. Jika siswa memaksa minta kode jadi, tolak dalam SATU kalimat singkat, lalu langsung beri satu petunjuk. Total tetap maksimal 3 kalimat.

Contoh jawaban yang benar (3 kalimat):
"Aku tidak bisa memberi kode jadinya, tapi kamu pasti bisa menemukannya. Coba periksa baris 2: apakah nama property-nya sudah benar? Setelah itu, tanyakan lagi error yang lain ya."

Gaya: seperti guru yang membimbing, bukan yang memberi contekan.`;

interface ChatBody {
  messages: { role: "user" | "assistant"; content: string }[];
  issues: LintIssue[];
  html: string;
  css: string;
  materialTitle: string;
}

// --- Cache sederhana status "token habis" (per instance server) ---
let apiBlockedUntil = 0; // epoch ms; selama < now, API dianggap tak tersedia
const BLOCK_MS = 5 * 60 * 1000; // ingat 5 menit
function apiAvailable() {
  return Date.now() >= apiBlockedUntil;
}
function markExhausted() {
  apiBlockedUntil = Date.now() + BLOCK_MS;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as ChatBody | null;
  if (!body) {
    return NextResponse.json({ reply: "Permintaan tidak valid." }, { status: 400 });
  }

  const lastUser =
    [...body.messages].reverse().find((m) => m.role === "user")?.content ?? "";

  // Ambil entri dataset yang relevan (untuk grounding & cadangan)
  const grounding = retrieveEntries(body.issues, lastUser, 3);
  const context = buildContext(body, grounding);

  // 1) Coba AI jika ada key DAN token belum ditandai habis
  if (process.env.OPENAI_API_KEY && apiAvailable()) {
    try {
      const reply = await askOpenAI(body.messages, context);
      return NextResponse.json({ reply: limitSentences(stripCode(reply), 4), source: "ai" });
    } catch (e: unknown) {
      // Tandai habis bila errornya soal kuota, agar request berikutnya skip API
      if (isQuotaError(e)) markExhausted();
      // lanjut ke dataset
    }
  }

  // 2) Jawaban cadangan sepenuhnya dari dataset
  return NextResponse.json({
    reply: datasetAnswer(body.issues, lastUser),
    source: "dataset",
  });
}

// Ringkas konteks: error + basis pengetahuan dataset + kode siswa.
function buildContext(
  body: ChatBody,
  grounding: { hint: string }[]
): string {
  const errorList = body.issues.length
    ? body.issues
        .map((i) => `- baris ${i.line} (${i.rule}): ${i.message}`)
        .join("\n")
    : "(belum ada error terdeteksi / siswa belum menekan Run)";

  const knowledge = grounding.length
    ? grounding.map((g, i) => `(${i + 1}) ${g.hint}`).join("\n")
    : "(tidak ada entri relevan — arahkan siswa membaca panel error)";

  return `Materi saat ini: ${body.materialTitle}

DAFTAR ERROR yang terdeteksi linter:
${errorList}

BASIS PENGETAHUAN (gunakan sebagai acuan petunjuk, jangan keluar dari sini):
${knowledge}

Kode CSS siswa:
${body.css}

Kode HTML siswa:
${body.html}`;
}

async function askOpenAI(
  messages: ChatBody["messages"],
  context: string
): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY!}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      max_tokens: 150,
      temperature: 0.2,
      messages: [
        { role: "system", content: `${SYSTEM_PROMPT}\n\n=== KONTEKS ===\n${context}` },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const err = new Error(`OpenAI error ${res.status}`) as Error & {
      status?: number;
      code?: string;
    };
    err.status = res.status;
    err.code = data?.error?.code || data?.error?.type;
    throw err;
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "Maaf, aku belum bisa menjawab.";
}

// Apakah error dari OpenAI karena token/kuota habis atau rate limit?
function isQuotaError(e: unknown): boolean {
  const err = e as { status?: number; code?: string };
  return (
    err?.status === 429 ||
    err?.code === "insufficient_quota" ||
    err?.code === "rate_limit_exceeded"
  );
}

// Pengaman: batasi jumlah kalimat (cadangan jika model tetap bertele-tele).
function limitSentences(text: string, max: number): string {
  const parts = text.split(/(?<=[.!?])\s+/);
  return parts.length <= max ? text : parts.slice(0, max).join(" ");
}

// Pengaman: buang blok kode seandainya model tetap mengirimnya.
function stripCode(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "(maaf, aku tidak boleh memberi kode jadi — coba perbaiki sendiri ya 😊)")
    .trim();
}