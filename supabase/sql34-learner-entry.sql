-- A learner enters from any computer with his name and a six-digit code (Edge function "learner").
-- Both tables are for the function only: no policies and no grants for anon / authenticated.
create table if not exists public.learner_sessions (
  h text primary key,                       -- keyed hash of the token; the token itself is only on the learner's device
  owner_id uuid not null references auth.users(id) on delete cascade,
  k text not null,                          -- the learner's row in user_data
  c text not null,                          -- keyed hash of the code: a new code ends the visit
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists learner_sessions_owner_idx on public.learner_sessions (owner_id);
create table if not exists public.learner_tries (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ip text not null, nm text not null,       -- keyed hashes
  ok boolean not null default false
);
create index if not exists learner_tries_at_idx on public.learner_tries (at);
alter table public.learner_sessions enable row level security;
alter table public.learner_tries enable row level security;
revoke all on public.learner_sessions, public.learner_tries from anon, authenticated;
grant select, insert, update, delete on public.learner_sessions, public.learner_tries to service_role;
create index if not exists user_data_hc_idx on public.user_data ((v->>'hc')) where v ? 'hc';
