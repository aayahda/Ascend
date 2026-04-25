# Ascend

A personal habit tracker with a GitHub-style heatmap and a dark, RPG-coded aesthetic.
Track binary habits (done / not done) and scale habits (0–N intensity), with
positive or negative polarity.

## Features

- GitHub-style 52-week heatmap per habit — click any cell to log or edit that day
- Binary habits (tick / untick) and scale habits (0–N intensity)
- Polarity: positive habits use a violet ramp, negative use a rose ramp
- Quiet daily summary: date, today's entries, longest current streak, total days logged
- Per-habit detail page with full year heatmap, stats, and history
- Archive, restore, and delete habits
- Email magic-link auth

## Stack

- Next.js 14 (App Router), TypeScript strict
- Tailwind CSS, shadcn/ui, Inter + Orbitron
- Supabase (Postgres + magic-link auth via `@supabase/ssr`)
- date-fns
- Server actions for all mutations

## Getting started

### 1. Install

```bash
git clone git@github.com:aayahda/Ascend.git
cd Ascend
npm install
```

### 2. Supabase

Create a free project at [supabase.com](https://supabase.com). In the SQL editor, run:

```sql
create table habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('binary','scale')),
  scale_min int,
  scale_max int,
  scale_labels jsonb,
  polarity text not null check (polarity in ('positive','negative')),
  color text,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create table entries (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  value int not null,
  note text,
  created_at timestamptz not null default now(),
  unique(habit_id, date)
);

alter table habits enable row level security;
alter table entries enable row level security;
create policy "own habits" on habits for all using (auth.uid() = user_id);
create policy "own entries" on entries for all using (auth.uid() = user_id);
```

### 3. Environment

Create `.env.local` with your Supabase keys (Settings → API):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

In Supabase, add `http://localhost:3000/auth/callback` under
**Authentication → URL Configuration → Redirect URLs**.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign in with a magic link, and create a habit.

## Project layout

```
app/
  page.tsx               Today view
  login/                 Magic-link sign-in
  auth/callback/         Session exchange
  habits/                List, new, [id], [id]/edit
  habits/actions.ts      Habit mutations
  entries/actions.ts     Entry mutations

components/
  Heatmap.tsx            Pure presentational grid
  LoggableHeatmap.tsx    Wraps Heatmap with click-to-log modal
  QuickLogRow.tsx        Today's quick-log control

lib/
  supabase/server.ts     SSR Supabase client
  supabase/browser.ts    Browser Supabase client
  stats.ts               computeSummary
  utils.ts               shadcn cn()

types/index.ts           Habit, Entry interfaces
middleware.ts            Auth guard
```

## Deploy

1. Push to GitHub
2. Import the repo in Vercel
3. Add the same env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` set to your Vercel URL)
4. In Supabase, add `https://your-domain.vercel.app/auth/callback` to the redirect URL whitelist
