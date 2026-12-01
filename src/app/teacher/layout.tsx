import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  // Siswa tidak boleh di area guru
  if (profile?.role !== "teacher") redirect("/student");

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar name={profile?.full_name || "Guru"} role="teacher" />
      {children}
    </div>
  );
}
