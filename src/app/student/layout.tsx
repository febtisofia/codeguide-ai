import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";

export default async function StudentLayout({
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

  // Guru tidak boleh di area siswa
  if (profile?.role === "teacher") redirect("/teacher");

  return (
    <div className="min-h-screen bg-[radial-gradient(60rem_30rem_at_50%_-10%,#dbe7ff_0%,transparent_60%)] bg-gray-50">
      <Navbar name={profile?.full_name || "Siswa"} role="student" />
      {children}
    </div>
  );
}
