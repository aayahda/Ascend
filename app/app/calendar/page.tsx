import { redirect } from "next/navigation";
import { format, subDays } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { ascendDate } from "@/lib/day";
import Calendar from "./_components/Calendar";
import type { PriorityRow, HabitLogRow } from "@/lib/calendar-stats";

export default async function CalendarPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("id, display_name, partner_id")
    .eq("id", user.id)
    .single();

  let partner: { id: string; display_name: string | null } | null = null;
  if (profile?.partner_id) {
    const { data: p } = await supabase
      .from("users")
      .select("id, display_name")
      .eq("id", profile.partner_id)
      .single();
    partner = p ?? null;
  }

  // Fetch ~6 months of data so users can browse a few months back
  const since = format(subDays(new Date(), 200), "yyyy-MM-dd");

  const userIds = partner ? [user.id, partner.id] : [user.id];
  const [priorities, habitLogs] = await Promise.all([
    supabase
      .from("priorities")
      .select("user_id, date, slot, completed")
      .in("user_id", userIds)
      .gte("date", since),
    supabase
      .from("habit_logs")
      .select("user_id, date, completed")
      .in("user_id", userIds)
      .gte("date", since),
  ]);

  return (
    <Calendar
      currentUserId={user.id}
      partner={partner}
      priorities={(priorities.data ?? []) as PriorityRow[]}
      habitLogs={(habitLogs.data ?? []) as HabitLogRow[]}
      todayStr={ascendDate()}
    />
  );
}
