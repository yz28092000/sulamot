-- sql18: a log of AI calls from the website, used only to cap each account's daily use.
create table if not exists public.ai_calls (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text,
  t timestamptz not null default now()
);
create index if not exists ai_calls_user_t on public.ai_calls (user_id, t);
alter table public.ai_calls enable row level security;
-- no policies: only the server function (service role) reads and writes this table.
