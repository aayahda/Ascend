import Link from "next/link";
import { redirect } from "next/navigation";
import { format, addDays, parseISO } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { ascendDate } from "@/lib/day";
import Top3Editor from "../_components/Top3Editor";

export default async function TomorrowPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = ascendDate();
  const tomorrow = format(addDays(parseISO(today), 1), "yyyy-MM-dd");

  const { data: priorities } = await supabase
    .from("priorities")
    .select("id, slot, text, completed")
    .eq("user_id", user.id)
    .eq("date", tomorrow)
    .order("slot", { ascending: true });

  const friendly = format(addDays(parseISO(today), 1), "EEEE, MMMM d");

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/app" className="btn mb-6 inline-block">← Back to today</Link>

      <div className="card-block">
        <div className="section-head">
          <span className="section-head__icon">✏️</span>
          <span className="section-head__title">Tomorrow&apos;s Top 3</span>
        </div>
        <p className="text-sm opacity-70 mb-4">
          {friendly} — set three things that matter so you wake up knowing exactly what to do.
        </p>
        <Top3Editor
          date={tomorrow}
          priorities={(priorities ?? []) as { id: string; slot: number; text: string; completed: boolean }[]}
          mode="tomorrow"
        />
      </div>
    </div>
  );
}
