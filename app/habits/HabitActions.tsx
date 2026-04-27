"use client";

import { useTransition } from "react";
import Link from "next/link";
import { archiveHabit, restoreHabit, deleteHabit } from "./actions";

interface HabitActionsProps {
  id: string;
  archived: boolean;
}

export default function HabitActions({ id, archived }: HabitActionsProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      {!archived && (
        <Link
          href={`/habits/${id}/edit`}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border)] text-text-muted hover:border-violet-500 hover:text-violet-300 transition-colors"
        >
          Edit
        </Link>
      )}
      {archived ? (
        <button
          onClick={() => startTransition(() => restoreHabit(id))}
          disabled={isPending}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border)] text-text-muted hover:border-violet-500 hover:text-violet-400 transition-colors disabled:opacity-50"
        >
          Restore
        </button>
      ) : (
        <button
          onClick={() => startTransition(() => archiveHabit(id))}
          disabled={isPending}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border)] text-text-dim hover:border-[var(--border-glow)] hover:text-text-muted transition-colors disabled:opacity-50"
        >
          Archive
        </button>
      )}
      <button
        onClick={() => {
          if (confirm("Delete this tracker and all its entries? This cannot be undone.")) {
            startTransition(() => deleteHabit(id));
          }
        }}
        disabled={isPending}
        className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border)] text-rose-400/60 hover:border-rose-600 hover:text-rose-400 transition-colors disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
