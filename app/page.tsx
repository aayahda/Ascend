import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function LandingPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isAuthed = !!user;
  return (
    <div className="dots min-h-screen">
      {/* Sticky nav */}
      <div className="fixed top-4 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 pointer-events-none">
        <nav className="pointer-events-auto flex items-center gap-2 px-4 py-2 bg-paper border-[3px] border-ink shadow-sm font-extrabold text-[0.85rem] uppercase tracking-wider">
          <span className="w-3 h-3 bg-coral border-2 border-ink rounded-full" />
          ASCEND
          <span className="opacity-50 hidden sm:inline">·</span>
          <span className="font-semibold hidden sm:inline">a daily ritual for two</span>
        </nav>

        {isAuthed ? (
          <Link
            href="/app"
            className="pointer-events-auto btn btn--yellow"
            style={{ padding: "10px 20px", fontSize: "0.9rem", boxShadow: "var(--shadow-sm)" }}
          >
            Open app →
          </Link>
        ) : (
          <div className="pointer-events-auto flex gap-2">
            <Link
              href="/login"
              className="btn"
              style={{ padding: "10px 18px", fontSize: "0.9rem", boxShadow: "var(--shadow-sm)" }}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="btn btn--yellow"
              style={{ padding: "10px 18px", fontSize: "0.9rem", boxShadow: "var(--shadow-sm)" }}
            >
              Sign up
            </Link>
          </div>
        )}
      </div>

      {/* Hero */}
      <section className="min-h-screen flex items-center justify-center text-center relative px-6 pt-32 pb-16">
        <div>
          <div
            className="font-extrabold inline-block relative"
            style={{
              fontSize: "clamp(5rem, 18vw, 14rem)",
              lineHeight: 0.85,
              letterSpacing: "-0.05em",
            }}
          >
            ASCEND
            <span
              aria-hidden
              className="absolute left-0 right-0 h-3 bg-yellow border-[3px] border-ink"
              style={{ bottom: "-10px", zIndex: -1, transform: "rotate(-1deg)" }}
            />
          </div>
          <p
            className="mt-12 font-bold mx-auto"
            style={{
              fontSize: "clamp(1.25rem, 3vw, 2rem)",
              maxWidth: 600,
            }}
          >
            A small daily thing. <br />
            Just for <em>us</em>.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <span className="pill pill--yellow">↑ Habits</span>
            <span className="pill pill--mint">✓ Top 3</span>
            <span className="pill pill--pink">♡ Mood</span>
            <span className="pill pill--lime">★ Daily Card</span>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[0.85rem] font-bold uppercase tracking-widest animate-bob">
          ↓ scroll ↓
        </div>
      </section>

      {/* The Note */}
      <section className="py-24">
        <div className="max-w-[900px] mx-auto px-6">
          <div className="note-card">
            <p>
              <strong>Thoki — I made this for us.</strong>
            </p>
            <p>
              Three priorities a day. The habits we&apos;re trying to build. The little
              moods we don&apos;t always say out loud.
            </p>
            <p>
              And every morning at 6, a card from your day lands on my phone — and mine on
              yours — to celebrate, cheer, or gently nudge.
            </p>
            <p>Not an app. A small thing we do, only us, every day.</p>
            <p className="text-2xl font-extrabold">One year. One streak. Just us.</p>
            <div className="signature">— Ijuice ♡</div>
          </div>
        </div>
      </section>

      {/* Four pillars */}
      <section className="py-24" style={{ background: "var(--ink)", color: "var(--paper)" }}>
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-center mb-8">
            <span className="sticker sticker--yellow">THE BUILDING BLOCKS</span>
            <h2 className="mt-4" style={{ color: "var(--paper)" }}>
              Four pieces.
              <br />
              One ritual.
            </h2>
          </div>

          <div className="pillar-grid mt-8">
            <Pillar
              num="01 / TOP 3"
              icon="⭐"
              title="The day's three things."
              tone="mint"
              body="Not a long list. Just three. Set them the night before so you wake up knowing exactly what matters."
            >
              ☑ Finish the design review<br />
              ☑ 30-min walk together<br />
              ☐ Call Mom
            </Pillar>

            <Pillar
              num="02 / HABITS"
              icon="🌱"
              title="The streaks we keep."
              tone="yellow"
              body="Daily, weekly, monthly. Each habit is a colored dot, a streak counter, and a year-long heatmap that gets more beautiful the longer you keep going."
            >
              💧 Water · 🔥 12<br />
              📖 Read 20 min · 🔥 5<br />
              🚭 No smoking · 🔥 0
            </Pillar>

            <Pillar
              num="03 / TRACKERS"
              icon="📊"
              title="The moods, the levels, the things you measure."
              tone="lavender"
              body="Happiness, stress, headaches, water, anything — all on a 0–5 scale. Some go up, some go down. The colors flip to match."
            >
              Mood &nbsp;&nbsp;&nbsp;&nbsp;◯ ◯ ◯ ● ◯ ◯ &nbsp;3/5<br />
              Stress &nbsp;● ◯ ◯ ◯ ◯ ◯ &nbsp;1/5 ↓
            </Pillar>

            <Pillar
              num="04 / DAILY CARD"
              icon="💌"
              title="The 6 AM moment."
              tone="pink"
              body={`Every morning, the card from yesterday lands on your phone. You react like the kindest teacher — a star, a "10/10", a note.`}
            >
              ⭐ 10/10 · &quot;so proud of you ♡&quot;<br />
              — sent to Ijuice · 6:14 AM
            </Pillar>
          </div>
        </div>
      </section>

      {/* Day in the life */}
      <section className="py-24">
        <div className="max-w-[900px] mx-auto px-6">
          <div className="text-center mb-8">
            <span className="sticker">A DAY, START TO START</span>
            <h2 className="mt-4">
              From 6 AM<br />
              to the next 6 AM.
            </h2>
            <p className="mt-4 opacity-60">
              A day starts at 6. Late-night habits still count. The morning report is the ritual.
            </p>
          </div>

          <div className="timeline mt-12">
            <TimelineItem dot="yellow" time="6:00 AM · Morning" title="Yesterday's card lands.">
              Open the app and Thoki&apos;s day from yesterday is waiting — Top 3, habits, moods. Or
              yours waiting for her.
            </TimelineItem>
            <TimelineItem dot="pink" time="6:05 AM · React" title="A star, a note, a nudge.">
              Pick a teacher-style reaction. Add a small custom note. The whole thing takes thirty
              seconds.
            </TimelineItem>
            <TimelineItem dot="mint" time="All day · Live" title="Tick things off as you go.">
              Top 3, habits, the mood/stress sliders. From bed, the gym, the car. Everything&apos;s
              shared, nothing is hidden.
            </TimelineItem>
            <TimelineItem dot="sky" time="11:00 PM · Wind down" title="Set tomorrow's three.">
              Pick three things that matter for tomorrow. Wake up knowing exactly what to do.
            </TimelineItem>
            <TimelineItem dot="coral" time="6:00 AM · The loop closes" title="A new card is sealed.">
              Yesterday is done. The new card is on its way to her. The streak — yours, hers, the one
              you share — ticks up by one.
            </TimelineItem>
          </div>
        </div>
      </section>

      {/* Shared streak */}
      <section className="py-24">
        <div className="max-w-[900px] mx-auto px-6 text-center">
          <span className="sticker sticker--mint">RELATIONSHIP GLUE</span>
          <h2 className="mt-4">
            One number<br />
            that&apos;s only ours.
          </h2>
          <p className="mt-4 opacity-60">
            The shared streak: every day we both finish our Top 3, it ticks up by one. Miss a day
            together and we start fresh.
          </p>

          <div
            className="mt-8 text-center py-16 px-6"
            style={{
              background: "var(--c-pink)",
              border: "5px solid var(--ink)",
              boxShadow: "var(--shadow-xl)",
            }}
          >
            <div
              className="font-extrabold"
              style={{
                fontSize: "clamp(6rem, 18vw, 12rem)",
                lineHeight: 1,
                letterSpacing: "-0.05em",
              }}
            >
              🔥 14
            </div>
            <div className="font-mono uppercase font-bold mt-4" style={{ letterSpacing: "0.15em" }}>
              Shared streak — and counting
            </div>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <section className="py-12" style={{ background: "var(--c-lime)" }}>
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="card">
              <div className="font-mono text-xs uppercase opacity-60">Sign in</div>
              <div className="text-lg font-bold mt-2">Just Google. Just us.</div>
            </div>
            <div className="card card--yellow">
              <div className="font-mono text-xs uppercase opacity-60">Day starts</div>
              <div className="text-lg font-bold mt-2">6 AM, every morning</div>
            </div>
            <div className="card card--pink">
              <div className="font-mono text-xs uppercase opacity-60">No notifications</div>
              <div className="text-lg font-bold mt-2">You come to it. It doesn&apos;t pull you.</div>
            </div>
            <div className="card card--sky">
              <div className="font-mono text-xs uppercase opacity-60">Calendar view</div>
              <div className="text-lg font-bold mt-2">Look back at any day, ever</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-32 px-6" style={{ background: "var(--c-coral)" }}>
        <div className="max-w-[720px] mx-auto">
          <span className="sticker sticker--yellow">YOUR TURN</span>
          <h2 className="mt-6">Want to feel it?</h2>
          <p className="text-lg my-6">
            Sign in with Google. Three priorities a day, the habits we keep, the moods we share —
            yours, hers, every morning at 6.
          </p>
          {isAuthed ? (
            <Link href="/app" className="btn btn--ink btn--xl">
              Open app →
            </Link>
          ) : (
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/signup" className="btn btn--ink btn--xl">
                Sign up →
              </Link>
              <Link href="/login" className="btn btn--xl">
                Log in
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer
        className="text-center py-10 px-6"
        style={{ background: "var(--ink)", color: "var(--paper)" }}
      >
        <div className="font-mono text-sm opacity-70">
          ASCEND · v0.1
        </div>
      </footer>
    </div>
  );
}

function Pillar({
  num,
  icon,
  title,
  body,
  tone,
  children,
}: {
  num: string;
  icon: string;
  title: string;
  body: string;
  tone: "mint" | "yellow" | "lavender" | "pink";
  children: React.ReactNode;
}) {
  return (
    <div
      className={`card card--${tone}`}
      style={{
        padding: 32,
        border: "5px solid var(--ink)",
        boxShadow: "var(--shadow-lg)",
        position: "relative",
        overflow: "hidden",
        color: "var(--ink)",
      }}
    >
      <div className="font-mono text-[0.85rem] font-bold opacity-70 mb-2">{num}</div>
      <span className="block text-5xl mb-4">{icon}</span>
      <h3 className="mb-3" style={{ fontSize: "1.75rem" }}>
        {title}
      </h3>
      <p className="text-[1.05rem] leading-relaxed">{body}</p>
      <div
        className="mt-5 p-4 font-mono text-sm leading-loose"
        style={{ background: "var(--paper)", border: "2px solid var(--ink)" }}
      >
        {children}
      </div>
    </div>
  );
}

function TimelineItem({
  dot,
  time,
  title,
  children,
}: {
  dot: string;
  time: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative mb-10">
      <div
        className="absolute w-7 h-7 border-[3px] border-ink rounded-full"
        style={{
          left: -34,
          top: 4,
          background: `var(--c-${dot})`,
          boxShadow: "3px 3px 0 0 var(--ink)",
        }}
      />
      <span
        className="font-mono text-[0.9rem] font-bold uppercase inline-block mb-2 px-3 py-1"
        style={{ background: "var(--ink)", color: "var(--paper)" }}
      >
        {time}
      </span>
      <h3 className="mb-2" style={{ fontSize: "1.4rem" }}>
        {title}
      </h3>
      <p className="text-base opacity-85">{children}</p>
    </div>
  );
}
