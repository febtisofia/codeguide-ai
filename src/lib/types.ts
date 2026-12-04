export type Role = "student" | "teacher";

export interface Profile {
  id: string;
  full_name: string | null;
  role: Role;
}

export interface Lesson {
  intro: string;                         // penjelasan singkat
  points: { title: string; text: string }[]; // poin-poin penting
  example: string;                       // contoh kode
  tip: string;                           // tips / kesalahan umum
  videoUrl?: string;                     // link video YouTube (opsional)
}

export interface Material {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  description: string;
  objectives: string[];
  // Materi singkat yang tampil di tombol "Detail"
  lesson: Lesson;
  // Kode awal yang sudah mengandung beberapa error untuk dilatih siswa
  starterHtml: string;
  starterCss: string;
}

// Satu temuan error dari linter
export interface LintIssue {
  line: number;        // nomor baris (1-based)
  column: number;      // kolom perkiraan
  rule: string;        // kode aturan, mis. "missing-semicolon"
  severity: "error" | "warning";
  message: string;     // pesan singkat untuk panel error
  source: "css" | "html" | "link";
}

export interface StudentActivity {
  student_id: string;
  full_name: string | null;
  total_debugs: number;           // total uji coba (jumlah klik Run)
  last_active: string | null;
  solved_count?: number;          // jumlah materi yang sudah selesai
  avg_minutes?: number | string | null; // rata-rata menit sampai selesai per materi
}

// Rincian aktivitas debugging per materi untuk seorang siswa
export interface MaterialActivity {
  student_id: string;
  material_id: string;
  total_debugs: number;           // uji coba pada materi ini
  last_active: string | null;
  first_attempt_at?: string | null;
  solved_at?: string | null;      // null = belum selesai
  attempts_to_solve?: number | null;           // uji coba ke-berapa berhasil
  minutes_to_solve?: number | string | null;   // menit sampai selesai
}
