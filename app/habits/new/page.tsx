import { createHabit } from "../actions";
import Link from "next/link";

interface SearchParams {
  error?: string;
}

export default function NewHabitPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="min-h-screen px-4 py-12">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="text-text-dim hover:text-text-muted transition-colors text-sm">
            ← Back
          </Link>
          <h1 className="font-orbitron text-2xl font-semibold text-violet-300 tracking-wide">
            New Tracker
          </h1>
        </div>

        <div className="card-base p-8" style={{ boxShadow: "0 0 40px rgb(139 92 246 / 0.1)" }}>
          <form action={createHabit} className="space-y-6">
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
                placeholder="e.g. Morning run, Headache severity"
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-bg-card-hover border border-[var(--border)] text-text-primary placeholder:text-text-dim focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">
                Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(["binary", "scale"] as const).map((t) => (
                  <label
                    key={t}
                    className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border)] bg-bg-card-hover cursor-pointer hover:border-[var(--border-glow)] transition-colors has-[:checked]:border-violet-500 has-[:checked]:bg-bg-card"
                  >
                    <input
                      type="radio"
                      name="type"
                      value={t}
                      defaultChecked={t === "binary"}
                      className="mt-0.5 accent-violet-500"
                    />
                    <div>
                      <div className="text-sm font-medium text-text-primary capitalize">{t}</div>
                      <div className="text-xs text-text-dim mt-0.5">
                        {t === "binary" ? "Done / not done" : "0–N intensity scale"}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Scale max (shown when scale is selected via JS, but we'll always show it) */}
            <ScaleMaxField />

            {/* Polarity */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">
                Polarity
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border)] bg-bg-card-hover cursor-pointer hover:border-[var(--border-glow)] transition-colors has-[:checked]:border-violet-500 has-[:checked]:bg-bg-card">
                  <input
                    type="radio"
                    name="polarity"
                    value="positive"
                    defaultChecked
                    className="mt-0.5 accent-violet-500"
                  />
                  <div>
                    <div className="text-sm font-medium text-violet-300">Positive</div>
                    <div className="text-xs text-text-dim mt-0.5">Higher = better (violet)</div>
                  </div>
                </label>
                <label className="flex items-start gap-3 p-4 rounded-xl border border-[var(--border)] bg-bg-card-hover cursor-pointer hover:border-[var(--border-glow)] transition-colors has-[:checked]:border-rose-500 has-[:checked]:bg-bg-card">
                  <input
                    type="radio"
                    name="polarity"
                    value="negative"
                    className="mt-0.5 accent-rose-500"
                  />
                  <div>
                    <div className="text-sm font-medium text-rose-400">Negative</div>
                    <div className="text-xs text-text-dim mt-0.5">Higher = worse (rose)</div>
                  </div>
                </label>
              </div>
            </div>

            {searchParams.error && (
              <p className="text-rose-400 text-xs">{searchParams.error}</p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl py-3 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors"
              style={{ boxShadow: "0 0 20px rgb(139 92 246 / 0.35)" }}
            >
              Create tracker
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ScaleMaxField() {
  return (
    <div id="scale-max-wrapper">
      <label htmlFor="scale_max" className="block text-sm font-medium text-text-muted mb-1.5">
        Scale maximum <span className="text-text-dim">(for scale trackers)</span>
      </label>
      <input
        id="scale_max"
        name="scale_max"
        type="number"
        min={1}
        max={100}
        defaultValue={5}
        className="w-24 rounded-xl px-4 py-2.5 text-sm bg-bg-card-hover border border-[var(--border)] text-text-primary focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
      />
    </div>
  );
}
