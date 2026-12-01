import { MATERIALS } from "@/lib/materials";
import MaterialCard from "@/components/MaterialCard";

const FEATURES = [
  { icon: "⌨️", label: "Code editor" },
  { icon: "👀", label: "Live preview" },
  { icon: "🚨", label: "Panel error" },
  { icon: "🤖", label: "Chatbot pemandu" },
];

export default function StudentHome() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-5 sm:pt-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-5 py-7 text-white shadow-lg shadow-brand-600/20 sm:px-10 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-24 hidden h-48 w-48 rounded-full bg-brand-300/20 blur-2xl sm:block" />
        <div className="pointer-events-none absolute right-6 top-6 hidden select-none font-mono text-sm leading-relaxed text-white/20 md:block">
          {"h1 {"}
          <br />
          {"  color: #fff;"}
          <br />
          {"}"}
        </div>

        <div className="relative animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            ✨ {MATERIALS.length} materi tersedia
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">
            Pilih Materi CSS
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
            Tiap materi punya code editor, live preview, panel error, dan
            chatbot yang memandu kamu menemukan sendiri perbaikannya lewat
            petunjuk.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {FEATURES.map((f) => (
              <span
                key={f.label}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 sm:text-sm"
              >
                <span aria-hidden>{f.icon}</span>
                {f.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <h2 className="mb-4 mt-8 text-sm font-bold uppercase tracking-wider text-gray-400">
        Daftar materi
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {MATERIALS.map((m, i) => (
          <MaterialCard key={m.id} material={m} index={i} />
        ))}
      </div>
    </main>
  );
}