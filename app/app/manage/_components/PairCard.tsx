"use client";

import { useState, useTransition } from "react";
import { createInvite, redeemInvite, unpair } from "../../_actions/pair";

export interface PairPartner {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface PairCardProps {
  partner: PairPartner | null;
  existingInvite: { code: string; expiresAt: string } | null;
}

export default function PairCard({ partner, existingInvite }: PairCardProps) {
  if (partner) return <PairedView partner={partner} />;
  return <UnpairedView initialInvite={existingInvite} />;
}

// ────────────────────────────────────────────────────────────────────────────
// Paired
// ────────────────────────────────────────────────────────────────────────────
function PairedView({ partner }: { partner: PairPartner }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const initial = (partner.display_name?.[0] ?? partner.email[0] ?? "?").toUpperCase();

  function handleUnpair() {
    if (
      !confirm(
        `Unpair from ${partner.display_name ?? partner.email}?\n\nYou'll both stop seeing each other's days. You can pair again later.`
      )
    ) {
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await unpair();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not unpair");
      }
    });
  }

  return (
    <div className="card card--mint card--lg mb-6">
      <div className="font-mono text-xs uppercase font-bold opacity-70 mb-3">
        YOUR PARTNER
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="partner-avatar">{initial}</div>
        <div className="min-w-0">
          <div className="font-extrabold text-lg truncate">
            {partner.display_name ?? "Partner"}
          </div>
          <div className="text-sm opacity-70 truncate">{partner.email}</div>
        </div>
      </div>

      <p className="text-sm opacity-80 mb-4">
        You&apos;re sharing your Top 3, habits, and trackers with each other every day.
      </p>

      {error && (
        <p
          className="font-mono text-sm font-bold p-3 mb-3"
          style={{ background: "var(--c-coral)", border: "2px solid var(--ink)" }}
        >
          {error}
        </p>
      )}

      <button
        onClick={handleUnpair}
        disabled={isPending}
        className="btn btn--coral"
      >
        {isPending ? "Unpairing…" : "Unpair"}
      </button>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Not paired
// ────────────────────────────────────────────────────────────────────────────
function UnpairedView({
  initialInvite,
}: {
  initialInvite: { code: string; expiresAt: string } | null;
}) {
  const [invite, setInvite] = useState(initialInvite);
  const [mode, setMode] = useState<"choose" | "have-code">("choose");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await createInvite();
        setInvite(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not create invite");
      }
    });
  }

  async function handleCopy() {
    if (!invite) return;
    try {
      await navigator.clipboard.writeText(invite.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable — silently ignore; code is visible on-screen.
    }
  }

  function handleRedeem(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await redeemInvite(formData);
        // On success the page revalidates and PairedView takes over.
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not redeem invite");
      }
    });
  }

  return (
    <div className="card card--pink card--lg mb-6">
      <div className="font-mono text-xs uppercase font-bold opacity-70 mb-2">
        YOUR PARTNER
      </div>
      <div className="font-bold mb-3">No one paired yet.</div>
      <p className="text-sm opacity-80 mb-4">
        Ascend is a daily ritual for two. Share a code with someone, or enter the
        code they sent you.
      </p>

      {/* Display the active invite if there is one */}
      {invite && (
        <div
          className="mb-4 p-4"
          style={{ background: "var(--paper)", border: "3px solid var(--ink)" }}
        >
          <div className="font-mono text-xs uppercase opacity-70 mb-2">
            Your invite code
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div
              className="font-extrabold tracking-widest"
              style={{ fontSize: "1.8rem", letterSpacing: "0.15em" }}
            >
              {invite.code}
            </div>
            <button
              onClick={handleCopy}
              className="btn"
              style={{ padding: "8px 14px", fontSize: "0.85rem" }}
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <p className="text-xs opacity-70 mt-3">
            Send this to your partner. Expires {formatExpiry(invite.expiresAt)}.
          </p>
        </div>
      )}

      {error && (
        <p
          className="font-mono text-sm font-bold p-3 mb-3"
          style={{ background: "var(--c-coral)", border: "2px solid var(--ink)" }}
        >
          {error}
        </p>
      )}

      {mode === "choose" && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleGenerate}
            disabled={isPending}
            className="btn btn--ink flex-1"
            style={{ minWidth: 200 }}
          >
            {isPending ? "Working…" : invite ? "New code" : "Generate invite code"}
          </button>
          <button
            onClick={() => setMode("have-code")}
            disabled={isPending}
            className="btn flex-1"
            style={{ minWidth: 200 }}
          >
            I have a code →
          </button>
        </div>
      )}

      {mode === "have-code" && (
        <form
          action={handleRedeem}
          className="flex flex-col gap-3"
        >
          <div className="field">
            <label className="field__label">Their invite code</label>
            <input
              name="code"
              className="input"
              placeholder="ABCDEF"
              autoFocus
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              maxLength={12}
              style={{ letterSpacing: "0.15em", textTransform: "uppercase" }}
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="btn btn--ink flex-1"
            >
              {isPending ? "Pairing…" : "Pair up"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("choose");
                setError(null);
              }}
              className="btn"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function formatExpiry(iso: string): string {
  const then = new Date(iso);
  const ms = then.getTime() - Date.now();
  const days = Math.round(ms / 86_400_000);
  if (days <= 0) return "soon";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}
