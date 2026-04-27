# Ascend

A personal life tracker with a GitHub-style heatmap and a dark, RPG-coded aesthetic.
Track anything — habits, symptoms, mood, sleep, pain — as binary entries
(yes / no) or scale entries (0–N intensity), with positive or negative polarity.

## Features

- GitHub-style 52-week heatmap per tracker — click any cell to log or edit that day
- Binary trackers (yes / no) and scale trackers (0–N intensity)
- Polarity: positive trackers use a violet ramp, negative use a rose ramp
- Quiet daily summary: date, today's entries, longest current streak, total days tracked
- Per-tracker detail page with full year heatmap, stats, and history
- Archive, restore, and delete trackers
- Google sign-in via Supabase Auth

## Stack

- Next.js 14 (App Router), TypeScript strict
- Tailwind CSS, shadcn/ui, Inter + Orbitron
- Supabase (Postgres + Google OAuth via `@supabase/ssr`)
- date-fns
- Server actions for all mutations

## Getting started (self-host)

### 1. Install

```bash
git clone git@github.com:aayahda/Ascend.git
cd Ascend
npm install
```

### 2. Supabase project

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

### 3. Google OAuth

1. In [Google Cloud Console](https://console.cloud.google.com), create a project, configure the OAuth consent screen (External, app name "Ascend"), and create an **OAuth 2.0 Client ID** (Web application).
2. Set the **Authorized redirect URI** to your Supabase project's callback:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
3. In Supabase → **Authentication → Providers → Google** → enable, paste the Client ID and Client Secret, save.
4. In Supabase → **Authentication → URL Configuration**, set:
   - **Site URL**: your deploy URL (or `http://localhost:3000` while developing)
   - **Redirect URLs**: include `http://localhost:3000/auth/callback` and your production callback

### 4. Environment

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

The anon key is from Supabase → Settings → API.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), continue with Google, create a tracker.

## Project layout

```
app/
  page.tsx               Today view
  login/                 Google sign-in
  auth/callback/         Session exchange
  habits/                List, new, [id], [id]/edit
  habits/actions.ts      Tracker mutations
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

> The internal table and route names use `habits` because that's what the project started as.
> The user-facing copy uses "tracker" — the schema is unchanged for backward compatibility.

## Deploy on Vercel

1. Push this repo to GitHub
2. In Vercel, **Add New → Project** → import the repo
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` — set to your Vercel URL (e.g. `https://ascend.vercel.app`)
4. Deploy
5. Back in Supabase → **Authentication → URL Configuration**:
   - Update **Site URL** to your Vercel URL
   - Add `https://<your-vercel-domain>/auth/callback` to **Redirect URLs**
6. Back in Google Cloud → **Credentials → your OAuth client**:
   - The redirect URI stays as the Supabase callback URL — no change needed
