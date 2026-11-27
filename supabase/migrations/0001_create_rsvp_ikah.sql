-- E-Wedding (wed-ikah): RSVP table, in the SAME Supabase project as wed-nisah
-- (cmnyonlekledwxnocizh). This is a separate table from wed-nisah's
-- public.rsvp — the two weddings share one Supabase project but never share
-- rows, so run this without touching public.rsvp / public.rsvp_wishes.
--   https://supabase.com/dashboard/project/cmnyonlekledwxnocizh/sql/new

create table if not exists public.rsvp_ikah (
  id bigint generated always as identity primary key,
  name text not null,
  attendance text not null check (attendance in ('hadir', 'tidak')),
  guest_count integer not null default 1 check (guest_count between 1 and 20),
  phone text,
  message text,
  created_at timestamptz not null default now()
);

alter table public.rsvp_ikah enable row level security;

-- Guests may submit RSVPs (insert) but cannot read the list.
drop policy if exists "guest_insert_rsvp_ikah" on public.rsvp_ikah;
create policy "guest_insert_rsvp_ikah"
  on public.rsvp_ikah for insert
  to anon
  with check (true);

create index if not exists rsvp_ikah_created_idx on public.rsvp_ikah (created_at desc);
create index if not exists rsvp_ikah_attendance_idx on public.rsvp_ikah (attendance);

-- Public "ucapan" (wishes) read surface — the ONLY public read path.
-- Runs with the view owner's privileges, not the querying role's, so it can
-- see every row even though anon still has zero SELECT policy on the base
-- table — the view's own column list and WHERE clause narrow that down to a
-- safe subset. Do NOT add a SELECT policy/grant on public.rsvp_ikah for
-- anon/authenticated; that would remove this safety margin and expose phone
-- numbers.
create or replace view public.rsvp_ikah_wishes
  with (security_invoker = false) -- explicit: must run as the view owner
as
select id, name, message, created_at
from public.rsvp_ikah
where message is not null
  and btrim(message) <> '';

comment on view public.rsvp_ikah_wishes is
  'Public read surface for guest wishes (wed-ikah). Exposes only id/name/message/created_at, and only rows with a non-empty message. Never add phone or attendance here.';

revoke all on public.rsvp_ikah_wishes from public;
grant select on public.rsvp_ikah_wishes to anon, authenticated;
