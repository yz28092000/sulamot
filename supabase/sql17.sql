-- 17. Join requests: a visitor sends only a name and an email. After the admin approves,
-- the admin sends a personal link; the link opens a form for name, role and password,
-- and the account is created already approved (edge function join-complete).
create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 5 and 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'done')),
  token text unique,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  sent_at timestamptz,
  done_at timestamptz
);
create unique index if not exists join_requests_open_email on public.join_requests (lower(email)) where status in ('pending', 'approved');
alter table public.join_requests enable row level security;
revoke all on public.join_requests from anon, authenticated;
grant select, update, delete on public.join_requests to authenticated;
drop policy if exists "join_requests: admin only" on public.join_requests;
create policy "join_requests: admin only" on public.join_requests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- anyone: send a request (name and email only)
create or replace function public.request_join(p_name text, p_email text)
returns text language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email)); n text := trim(p_name);
begin
  if n = '' or char_length(n) > 80 or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(e) > 200 then return 'bad'; end if;
  if exists (select 1 from auth.users u where lower(u.email) = e) then return 'exists'; end if;
  if exists (select 1 from public.join_requests r where lower(r.email) = e and r.status in ('pending', 'approved')) then return 'already'; end if;
  if (select count(*) from public.join_requests r where r.status = 'pending') >= 500 then return 'busy'; end if;
  insert into public.join_requests (name, email) values (n, e);
  return 'ok';
end $$;
revoke all on function public.request_join(text, text) from public;
grant execute on function public.request_join(text, text) to anon, authenticated;

-- admin: approve (makes the personal link's token) or reject
create or replace function public.approve_join(p_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare t text;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.join_requests set status = 'approved', approved_at = now(),
    token = coalesce(token, replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
    where id = p_id and status in ('pending', 'approved') returning token into t;
  return t;
end $$;
revoke all on function public.approve_join(uuid) from public, anon;
grant execute on function public.approve_join(uuid) to authenticated;

-- the link: name and email for the form (valid for 30 days after approval)
create or replace function public.join_info(p_token text)
returns table (name text, email text) language sql stable security definer set search_path = '' as $$
  select r.name, r.email from public.join_requests r
  where p_token is not null and char_length(p_token) >= 40 and r.token = p_token and r.status = 'approved' and r.approved_at > now() - interval '30 days';
$$;
revoke all on function public.join_info(text) from public;
grant execute on function public.join_info(text) to anon, authenticated;
