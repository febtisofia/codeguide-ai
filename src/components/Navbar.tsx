"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Navbar({
  name,
  role,
}: {
  name: string;
  role: "student" | "teacher";
}) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-800 font-mono text-sm font-bold text-white">{"</>"}</span>
          <span className="truncate text-base font-extrabold tracking-tight text-gray-900 sm:text-lg">CodeGuide AI</span>
          <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600">
            {role === "teacher" ? "Guru" : "Siswa"}
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 text-sm text-gray-600 sm:flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="max-w-[10rem] truncate">Halo, {name}</span>
          </span>
          <button
            onClick={handleLogout}
            className="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
