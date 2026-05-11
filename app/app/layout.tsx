import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "./_components/Sidebar";
import MobileChrome from "./_components/MobileChrome";
import "./app-shell.css";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let { data: me } = await supabase
    .from("users")
    .select("id, email, display_name, avatar_url, partner_id")
    .eq("id", user.id)
    .single();

  // Self-heal: if the public.users row is missing, create it.
  // (Defensive; the auth.users → public.users trigger should normally do this.)
  if (!me) {
    const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
    await supabase.from("users").insert({
      id: user.id,
      email: user.email!,
      display_name:
        meta.name ?? meta.full_name ?? user.email!.split("@")[0],
      avatar_url: meta.avatar_url ?? null,
    });
    const refetch = await supabase
      .from("users")
      .select("id, email, display_name, avatar_url, partner_id")
      .eq("id", user.id)
      .single();
    me = refetch.data;
  }

  let partner: { id: string; display_name: string | null; email: string; avatar_url: string | null; created_at?: string } | null = null;
  if (me?.partner_id) {
    const { data: p } = await supabase
      .from("users")
      .select("id, email, display_name, avatar_url")
      .eq("id", me.partner_id)
      .single();
    partner = p ?? null;
  }

  const profile = {
    id: me?.id ?? user.id,
    email: me?.email ?? user.email ?? "",
    display_name: me?.display_name ?? me?.email?.split("@")[0] ?? "Friend",
    avatar_url: me?.avatar_url ?? null,
  };

  return (
    <div className="app-shell-root">
      <Sidebar profile={profile} partner={partner} />

      <main className="app-main">
        <MobileChrome profile={profile} partner={partner} />
        <div className="app-content">{children}</div>
      </main>
    </div>
  );
}
