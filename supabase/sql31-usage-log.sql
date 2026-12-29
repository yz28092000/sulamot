-- one row for every visit to a screen: how long, which buttons, where it stopped. No typed text, no IP address. Read only by the admin; deleted after 180 days
create table if not exists public.usage_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ct timestamptz not null,
  user_id uuid default auth.uid() references auth.users(id) on delete cascade,
  sid text not null check (char_length(sid) between 6 and 40),
  role text check (char_length(role) <= 20),
  dev text check (dev in ('m','t','d')),
  lr text check (char_length(lr) <= 40),
  view text not null check (char_length(view) between 1 and 40),
  detail text check (char_length(detail) <= 120),
  pos text check (char_length(pos) <= 60),
  ms int not null default 0 check (ms between 0 and 86400000),
  n int not null default 0 check (n between 0 and 100000),
  dead int not null default 0 check (dead between 0 and 100000),
  done boolean not null default false,
  fin boolean not null default false,
  acts jsonb check (acts is null or (jsonb_typeof(acts) = 'array' and pg_column_size(acts) <= 12000))
);
create index if not exists usage_log_at_idx on public.usage_log (at desc);
create index if not exists usage_log_user_idx on public.usage_log (user_id);
alter table public.usage_log enable row level security;
revoke all on public.usage_log from anon, authenticated;
grant insert (ct, user_id, sid, role, dev, lr, view, detail, pos, ms, n, dead, done, fin, acts) on public.usage_log to anon, authenticated;
grant select, delete on public.usage_log to authenticated;
create policy "usage_log: anyone records" on public.usage_log for insert to anon, authenticated with check (user_id is null or user_id = (select auth.uid()));
create policy "usage_log: admin reads" on public.usage_log for select to authenticated using ((select public.is_admin()));
create policy "usage_log: admin deletes" on public.usage_log for delete to authenticated using ((select public.is_admin()));
select cron.schedule('sulamot-usage-log-clean', '20 2 * * *', $$delete from public.usage_log where at < now() - interval '180 days'$$);
