import Link from "next/link";
import { signUpWithPassword, signInWithGoogle } from "../login/actions";

interface SearchParams {
  error?: string;
  sent?: string;
}

export default function SignUpPage({ searchParams }: { searchParams: SearchParams }) {
  // Sent state — shown after a sign-up that requires email confirmation
  if (searchParams.sent) {
    return (
      <div className="dots min-h-screen flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Link
              href="/"
              className="font-extrabold inline-block"
              style={{ fontSize: "3rem", letterSpacing: "-0.05em", lineHeight: 1 }}
            >
              ASCEND
            </Link>
          </div>
          <div className="card card--lg card--mint text-center">
            <div className="text-5xl mb-3">📬</div>
            <h3 className="mb-3" style={{ fontSize: "1.5rem" }}>
              Check your inbox
            </h3>
            <p className="text-sm">
              We sent a confirmation link to{" "}
              <span className="font-mono font-bold">{searchParams.sent}</span>.
              Click it to finish creating your account.
            </p>
            <Link href="/login" className="btn mt-6 inline-block">
              ← Back to sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dots min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-10">
          <Link
            href="/"
            className="font-extrabold inline-block"
            style={{ fontSize: "3rem", letterSpacing: "-0.05em", lineHeight: 1 }}
          >
            ASCEND
          </Link>
          <p className="mt-3 text-sm font-bold opacity-70">Create your account.</p>
        </div>

        {/* Card */}
        <div className="card card--lg">
          {/* Google */}
          <form action={signInWithGoogle}>
            <button type="submit" className="btn btn--yellow w-full">
              <GoogleIcon />
              Continue with Google
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-[2px] bg-ink" />
            <div className="font-mono text-xs uppercase tracking-widest opacity-60">or with email</div>
            <div className="flex-1 h-[2px] bg-ink" />
          </div>

          {/* Email + password + name */}
          <form action={signUpWithPassword} className="flex flex-col gap-4">
            <div className="field">
              <label className="field__label" htmlFor="display_name">Display name</label>
              <input
                id="display_name"
                name="display_name"
                type="text"
                placeholder="What should we call you?"
                required
                maxLength={40}
                className="input"
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className="input"
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="At least 6 characters"
                required
                minLength={6}
                className="input"
              />
            </div>

            {searchParams.error && (
              <p
                className="font-mono text-sm font-bold p-3"
                style={{ background: "var(--c-coral)", border: "2px solid var(--ink)" }}
              >
                {searchParams.error}
              </p>
            )}

            <button type="submit" className="btn btn--ink mt-2">
              Create account →
            </button>
          </form>
        </div>

        <p className="text-center mt-8 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="font-bold underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}
