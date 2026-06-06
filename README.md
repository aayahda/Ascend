# Ascend

A small daily thing for two.

Three priorities a day, the habits you're building, the moods you don't always
say out loud — shared between two people, and only the two of you. Every morning
at 6, yesterday's card from your partner lands on your phone.

## Stack

- Next.js 14 (App Router), TypeScript
- Tailwind CSS, shadcn/ui
- Supabase (Postgres + Google OAuth)
- Server actions for all mutations

## Running locally

```bash
npm install
npm run dev
```

You'll need a Supabase project with the schema in `supabase/migrations/` applied,
Google OAuth configured in Supabase Auth, and a `.env.local` with your project
URL, anon key, and site URL.
