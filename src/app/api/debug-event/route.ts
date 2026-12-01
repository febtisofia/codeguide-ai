import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Mencatat satu aktivitas debugging milik siswa yang sedang login.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const materialId = String(body.materialId ?? "unknown");
  const errorCount = Number(body.errorCount ?? 0);

  const { error } = await supabase.from("debug_events").insert({
    user_id: user.id,
    material_id: materialId,
    error_count: Number.isFinite(errorCount) ? errorCount : 0,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
