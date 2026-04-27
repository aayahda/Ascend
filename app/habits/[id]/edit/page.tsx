import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { updateHabit } from "../../actions";
import type { Habit } from "@/types";

interface SearchParams {
  error?: string;
}

export default async function EditHabitPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: SearchParams;
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: habit } = await supabase
    .from("habits")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!habit) notFound();
  const h = habit as Habit;

  const updateAction = updateHabit.bind(null, h.id);

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href={`/habits/${h.id}`} className="text-text-dim hover:text-text-muted transition-colors text-sm">
            ← Back
          </Link>
          <h1 className="font-orbitron text-2xl font-semibold text-violet-300 tracking-wide">
            Edit Tracker
          </h1>
        </div>

        <div className="card-base p-8" style={{ boxShadow: "0 0 40px rgb(139 92 246 / 0.1)" }}>
          <form action={updateAction} className="space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-text-muted mb-1.5">
                What to track
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                maxLength={80}
                defaultValue={h.name}
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-bg-card-hover border border-[var(--border)] text-text-primary placeholder:text-text-dim focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
              />
            </div>

            {/* Type (read-only) */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1.5">Type</label>
              <div className="px-4 py-2.5 rounded-xl bg-bg-card-hover border border-[var(--border)] text-text-muted text-sm capitalize">
                {h.type} {h.type === "scale" && <span className="text-text-dim">(0–{h.scale_max})</span>}
                <span className="text-text-dim text-xs ml-2">· can&apos;t change type</span>
              </div>
            </div>

            {/* Scale max (only for scale trackers) */}
            {h.type === "scale" && (
              <div>
                <label htmlFor="scale_max" className="block text-sm font-medium text-text-muted mb-1.5">
                  Scale maximum
                </label>
                <input
                  id="scale_max"
                  name="scale_max"
                  type="number"
                  min={1}
                  max={100}
                  defaultValue={h.scale_max ?? 5}
                  className="w-24 rounded-xl px-4 py-2.5 text-sm bg-bg-card-hover border border-[var(--border)] text-text-primary focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                />
              </div>
            )}

            {/* Polarity */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Polarity</label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border)] bg-bg-card-hover cursor-pointer hover:border-[var(--border-glow)] transition-colors has-[:checked]:border-violet-500 has-[:checked]:bg-bg-card">
                  <input
                    type="radio"
                    name="polarity"
                    value="positive"
                    defaultChecked={h.polarity === "positive"}
                    className="mt-0.5 accent-violet-500"
                  />
                  <div>
                    <div className="text-sm font-medium text-violet-300">Positive</div>
                    <div className="text-xs text-text-dim mt-0.5">Higher = better</div>
                  </div>
                </label>
                <label className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border)] bg-bg-card-hover cursor-pointer hover:border-[var(--border-glow)] transition-colors has-[:checked]:border-rose-500 has-[:checked]:bg-bg-card">
                  <input
                    type="radio"
                    name="polarity"
                    value="negative"
                    defaultChecked={h.polarity === "negative"}
                    className="mt-0.5 accent-rose-500"
                  />
                  <div>
                    <div className="text-sm font-medium text-rose-400">Negative</div>
                    <div className="text-xs text-text-dim mt-0.5">Higher = worse</div>
                  </div>
                </label>
              </div>
            </div>

            {searchParams.error && (
              <p className="text-rose-400 text-xs">{searchParams.error}</p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 rounded-xl py-3 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors"
                style={{ boxShadow: "0 0 20px rgb(139 92 246 / 0.35)" }}
              >
                Save changes
              </button>
              <Link
                href={`/habits/${h.id}`}
                className="px-4 py-3 rounded-xl text-sm font-medium border border-[var(--border)] text-text-muted hover:border-[var(--border-glow)] transition-colors"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
