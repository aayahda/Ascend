-- 0002_pairing.sql
-- Pairing: invite codes, atomic redeem/unpair RPCs, and partner-read RLS.
--
-- Assumes 0001 already created public.users with a nullable partner_id column,
-- plus the per-user tables: habits, habit_logs, trackers, tracker_logs, priorities.
--
-- Safe to re-run: every statement is idempotent (IF NOT EXISTS / DROP+CREATE).

-- ============================================================================
-- pair_invites
-- ============================================================================
create table if not exists public.pair_invites (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  created_by  uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default (now() + interval '7 days'),
  redeemed_at timestamptz,
  redeemed_by uuid references auth.users(id) on delete set null
);

create index if not exists pair_invites_created_by_idx on public.pair_invites(created_by);
create index if not exists pair_invites_code_idx       on public.pair_invites(code);

alter table public.pair_invites enable row level security;

drop policy if exists "pair_invites: read own"   on public.pair_invites;
drop policy if exists "pair_invites: create own" on public.pair_invites;

create policy "pair_invites: read own" on public.pair_invites
  for select using (created_by = auth.uid() or redeemed_by = auth.uid());

create policy "pair_invites: create own" on public.pair_invites
  for insert with check (created_by = auth.uid());

-- ============================================================================
-- helper: my_partner_id() — used in partner-read policies below.
-- SECURITY DEFINER so the policies that call it don't recurse through RLS.
-- ============================================================================
create or replace function public.my_partner_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select partner_id from public.users where id = auth.uid();
$$;

grant execute on function public.my_partner_id() to authenticated;

-- ============================================================================
-- redeem_pair_invite(code) — atomic pair formation.
-- Validates the invite, ensures neither user is already paired, then sets
-- both users' partner_id to each other and marks the invite redeemed.
-- All-or-nothing.
-- ============================================================================
create or replace function public.redeem_pair_invite(invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite     public.pair_invites%rowtype;
  v_me         uuid := auth.uid();
  v_me_paired  uuid;
  v_inv_paired uuid;
begin
  if v_me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into v_invite
  from public.pair_invites
  where code = invite_code
  for update;

  if not found then
    raise exception 'invite not found' using errcode = 'P0002';
  end if;

  if v_invite.redeemed_at is not null then
    raise exception 'invite already used' using errcode = 'P0001';
  end if;

  if v_invite.expires_at < now() then
    raise exception 'invite expired' using errcode = 'P0001';
  end if;

  if v_invite.created_by = v_me then
    raise exception 'cannot redeem your own invite' using errcode = 'P0001';
  end if;

  select partner_id into v_me_paired  from public.users where id = v_me;
  select partner_id into v_inv_paired from public.users where id = v_invite.created_by;

  if v_me_paired is not null then
    raise exception 'you are already paired' using errcode = 'P0001';
  end if;
  if v_inv_paired is not null then
    raise exception 'inviter is already paired' using errcode = 'P0001';
  end if;

  update public.users set partner_id = v_invite.created_by where id = v_me;
  update public.users set partner_id = v_me                where id = v_invite.created_by;

  update public.pair_invites
     set redeemed_at = now(), redeemed_by = v_me
   where id = v_invite.id;

  return v_invite.id;
end;
$$;

grant execute on function public.redeem_pair_invite(text) to authenticated;

-- ============================================================================
-- unpair() — atomic separation. Clears partner_id on both sides.
-- No-op when called by an unpaired user.
-- ============================================================================
create or replace function public.unpair()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me      uuid := auth.uid();
  v_partner uuid;
begin
  if v_me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select partner_id into v_partner from public.users where id = v_me;
  if v_partner is null then
    return;
  end if;

  update public.users set partner_id = null where id = v_me;
  update public.users set partner_id = null where id = v_partner;
end;
$$;

grant execute on function public.unpair() to authenticated;

-- ============================================================================
-- Partner-read RLS — partner can SEE the other's rows; writes stay restricted.
-- Postgres ORs multiple permissive policies, so these layer on top of the
-- existing "own row" policies without replacing them.
-- ============================================================================

drop policy if exists "users: read partner" on public.users;
create policy "users: read partner" on public.users
  for select using (id = public.my_partner_id());

drop policy if exists "habits: read partner" on public.habits;
create policy "habits: read partner" on public.habits
  for select using (user_id = public.my_partner_id());

drop policy if exists "habit_logs: read partner" on public.habit_logs;
create policy "habit_logs: read partner" on public.habit_logs
  for select using (user_id = public.my_partner_id());

drop policy if exists "trackers: read partner" on public.trackers;
create policy "trackers: read partner" on public.trackers
  for select using (user_id = public.my_partner_id());

drop policy if exists "tracker_logs: read partner" on public.tracker_logs;
create policy "tracker_logs: read partner" on public.tracker_logs
  for select using (user_id = public.my_partner_id());

drop policy if exists "priorities: read partner" on public.priorities;
create policy "priorities: read partner" on public.priorities
  for select using (user_id = public.my_partner_id());
