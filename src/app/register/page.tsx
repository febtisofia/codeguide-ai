"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Ubah pesan galat Supabase (bahasa Inggris) menjadi bahasa Indonesia
  function translateError(message: string): string {
    const m = message.toLowerCase();
    if (m.includes("already registered")) return "Email sudah terdaftar. Silakan masuk.";
    if (m.includes("invalid email") || m.includes("unable to validate email"))
      return "Format email tidak valid. Contoh: nama@email.com";
    if (m.includes("password")) return "Kata sandi minimal 6 karakter.";
    if (m.includes("rate limit")) return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
    return "Pendaftaran gagal. Periksa data kamu lalu coba lagi.";
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    // Validasi sendiri (form memakai noValidate), supaya pesan galat tampil
    // di kotak merah dan bisa difoto untuk dokumentasi pengujian.
    if (!fullName.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Format email tidak valid. Contoh: nama@email.com");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        // Metadata dipakai trigger SQL untuk mengisi tabel profiles
        data: { full_name: fullName, role },
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(translateError(error.message));
      setLoading(false);
      return;
    }

    // Jika konfirmasi email aktif, session belum ada
    if (!data.session) {
      setNotice(
        "Pendaftaran berhasil! Cek email kamu untuk konfirmasi, lalu masuk."
      );
      setLoading(false);
      return;
    }

    router.push(role === "teacher" ? "/teacher" : "/student");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-white px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-brand-700">Daftar Akun</h1>
          <p className="mt-1 text-sm text-gray-500">
            Buat akun sebagai siswa atau guru.
          </p>
        </div>

        <form onSubmit={handleRegister} noValidate className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="Nama kamu"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Daftar sebagai
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(["student", "teacher"] as Role[]).map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                    role === r
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {r === "student" ? "👩‍🎓 Siswa" : "👨‍🏫 Guru"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="nama@email.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Kata Sandi
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="Minimal 6 karakter"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
          {notice && (
            <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-brand-600">
            Masuk
          </Link>
        </p>
      </div>
    </main>
  );
}