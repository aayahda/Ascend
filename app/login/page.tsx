import { sendMagicLink } from "./actions";

interface SearchParams {
  sent?: string;
  error?: string;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo / title */}
        <div className="text-center mb-8">
          <h1 className="font-orbitron text-4xl font-bold text-violet-400 tracking-widest mb-2">
            ASCEND
          </h1>
          <p className="text-text-muted text-sm">Track your habits. Level up.</p>
        </div>

        {/* Card */}
        <div
          className="card-base card-hover p-8"
          style={{ boxShadow: "0 0 40px rgb(139 92 246 / 0.15)" }}
        >
          {searchParams.sent ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-4">✉️</div>
              <h2 className="font-orbitron text-lg text-violet-300 mb-2 tracking-wide">
                Check your inbox
              </h2>
              <p className="text-text-muted text-sm leading-relaxed">
                A magic link is on its way. Click it to sign in — no password needed.
              </p>
            </div>
          ) : (
            <form action={sendMagicLink} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-text-muted mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl px-4 py-2.5 text-sm bg-bg-card-hover border border-[var(--border)] text-text-primary placeholder:text-text-dim focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                />
              </div>

              {searchParams.error && (
                <p className="text-rose-400 text-xs">{searchParams.error}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl py-2.5 text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition-colors glow-violet"
                style={{ boxShadow: "0 0 20px rgb(139 92 246 / 0.35)" }}
              >
                Send magic link
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-text-dim text-xs mt-6">
          No account needed — just enter your email.
        </p>
      </div>
    </div>
  );
}
