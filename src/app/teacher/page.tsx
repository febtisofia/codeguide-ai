import { createClient } from "@/lib/supabase/server";
import TeacherTable from "@/components/TeacherTable";
import { MATERIALS } from "@/lib/materials";
import { formatMinutes } from "@/lib/format";
import type { StudentActivity, MaterialActivity } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TeacherDashboard() {
  const supabase = createClient();

  // Ringkasan per siswa + rincian per materi (diambil bersamaan)
  const [{ data: summary }, { data: perMaterial }] = await Promise.all([
    supabase
      .from("student_activity")
      .select("*")
      .order("last_active", { ascending: false, nullsFirst: false }),
    supabase.from("student_material_activity").select("*"),
  ]);

  const students = (summary ?? []) as StudentActivity[];
  const breakdown = (perMaterial ?? []) as MaterialActivity[];

  const totalStudents = students.length;
  const totalAttempts = students.reduce((s, x) => s + (x.total_debugs || 0), 0);
  const activeToday = students.filter(
    (x) =>
      x.last_active &&
      Date.now() - new Date(x.last_active).getTime() < 24 * 3600 * 1000
  ).length;

  // Tugas selesai = pasangan (siswa, materi) yang sudah bebas error
  const solvedTasks = students.reduce((s, x) => s + (x.solved_count ?? 0), 0);
  const possibleTasks = totalStudents * MATERIALS.length;

  // Rata-rata menit sampai selesai (dari semua tugas yang sudah selesai)
  const minutesList = breakdown
    .filter((b) => b.minutes_to_solve !== null && b.minutes_to_solve !== undefined)
    .map((b) => Number(b.minutes_to_solve))
    .filter((n) => Number.isFinite(n));
  const avgMinutes = minutesList.length
    ? minutesList.reduce((a, b) => a + b, 0) / minutesList.length
    : null;

  // Siswa dengan uji coba terbanyak (hanya jika ada aktivitas)
  const topStudent = [...students].sort(
    (a, b) => (b.total_debugs || 0) - (a.total_debugs || 0)
  )[0];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-5 sm:pt-8">
      {/* ==== Hero ==== */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-5 py-7 text-white shadow-lg shadow-brand-600/20 sm:px-10 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-24 hidden h-48 w-48 rounded-full bg-brand-300/20 blur-2xl sm:block" />

        <div className="relative animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            📊 Ringkasan kelas
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">
            Dashboard Guru
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
            Pantau berapa kali siswa menguji kodenya dan berapa menit mereka
            berhasil menyelesaikan tugas (memperbaiki error). Klik nama siswa
            untuk melihat rincian per materi.
          </p>

          {topStudent && (topStudent.total_debugs || 0) > 0 && (
            <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-2xl bg-white/10 px-3.5 py-2 text-xs ring-1 ring-white/15 sm:text-sm">
              <span aria-hidden>🏆</span>
              <span className="truncate">
                Paling aktif:{" "}
                <b className="font-bold">
                  {topStudent.full_name || "(tanpa nama)"}
                </b>{" "}
                · {topStudent.total_debugs}× uji coba
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ==== Kartu ringkasan ==== */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <StatCard
          label="Jumlah Siswa"
          value={String(totalStudents)}
          hint={`${activeToday} aktif 24 jam terakhir`}
          icon="👥"
          bar="from-blue-500 to-indigo-500"
          chip="bg-blue-50 ring-blue-100"
          delay={0}
        />
        <StatCard
          label="Total Uji Coba"
          value={String(totalAttempts)}
          hint={
            totalStudents
              ? `≈ ${(totalAttempts / totalStudents).toFixed(1).replace(".", ",")} per siswa`
              : "Belum ada siswa"
          }
          icon="🐞"
          bar="from-rose-500 to-orange-400"
          chip="bg-rose-50 ring-rose-100"
          delay={80}
        />
        <StatCard
          label="Tugas Selesai"
          value={String(solvedTasks)}
          hint={`dari ${possibleTasks} tugas (${totalStudents} siswa × ${MATERIALS.length} materi)`}
          icon="✅"
          bar="from-emerald-500 to-teal-400"
          chip="bg-emerald-50 ring-emerald-100"
          delay={160}
        />
        <StatCard
          label="Rata-rata Waktu Selesai"
          value={formatMinutes(avgMinutes)}
          hint="per tugas, sampai kode bebas error"
          icon="⏱️"
          bar="from-amber-400 to-yellow-400"
          chip="bg-amber-50 ring-amber-100"
          delay={240}
        />
      </div>

      {/* ==== Tabel aktivitas (bisa di-expand) ==== */}
      <h2 className="mt-8 text-sm font-bold uppercase tracking-wider text-gray-400">
        Aktivitas siswa
      </h2>

      <dl className="mt-3 grid gap-2 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-xs leading-relaxed text-gray-600 sm:grid-cols-3 sm:text-sm">
        <div>
          <dt className="font-bold text-brand-700">Uji coba</dt>
          <dd>Berapa kali siswa menekan tombol Run.</dd>
        </div>
        <div>
          <dt className="font-bold text-brand-700">Selesai</dt>
          <dd>Uji coba pertama yang sudah tidak menemukan error lagi.</dd>
        </div>
        <div>
          <dt className="font-bold text-brand-700">Waktu selesai</dt>
          <dd>
            Lama pengerjaan dari uji coba pertama sampai selesai. Jeda lebih
            dari 30 menit dianggap istirahat dan tidak dihitung.
          </dd>
        </div>
      </dl>

      <div className="-mt-4 animate-fade-up [animation-delay:240ms]">
        <TeacherTable students={students} breakdown={breakdown} />
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  bar,
  chip,
  delay,
}: {
  label: string;
  value: string;
  hint: string;
  icon: string;
  bar: string;
  chip: string;
  delay: number;
}) {
  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className="group relative flex animate-fade-up items-start gap-3 overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-600/10 sm:gap-4 sm:p-5"
    >
      <div
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${bar}`}
      />
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl ring-1 transition group-hover:scale-110 sm:h-14 sm:w-14 sm:text-3xl ${chip}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="whitespace-nowrap text-xl font-extrabold tabular-nums text-gray-900 sm:text-3xl">
          {value}
        </p>
        <p className="text-xs font-semibold text-gray-700 sm:text-sm">{label}</p>
        <p className="mt-0.5 text-[11px] leading-snug text-gray-400 sm:text-xs">
          {hint}
        </p>
      </div>
    </div>
  );
}
