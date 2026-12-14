-- sql29: institutions. A principal (job 'principal') manages one or more institutions;
-- teachers and other staff join an institution by name. The site admin verifies each principal
-- before the principal can see anything. A verified principal reads (never writes) the learners
-- of the staff in the institution: all of a member's learners when the member is in this institution
-- only, otherwise only the learners whose record names this institution.

create table if not exists public.inst_members (
  inst text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('principal', 'staff')),
  ok boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (inst, user_id)
);
alter table public.inst_members enable row level security;
drop policy if exists "inst_members: see own, admin all" on public.inst_members;
create policy "inst_members: see own, admin all" on public.inst_members for select using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "inst_members: admin updates" on public.inst_members;
create policy "inst_members: admin updates" on public.inst_members for update using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "inst_members: leave own, admin all" on public.inst_members;
create policy "inst_members: leave own, admin all" on public.inst_members for delete using (user_id = (select auth.uid()) or (select public.is_admin()));
create index if not exists inst_members_user on public.inst_members (user_id);

-- 'principal' is a job too
create or replace function public.set_my_job(p_job text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_job is null or p_job not in ('parent', 'teacher', 'sped', 'slp', 'ot', 'principal') then raise exception 'bad job'; end if;
  update public.profiles set job = p_job where id = auth.uid();
end $$;

create or replace function public.inst_norm(p text) returns text language sql immutable set search_path = '' as $$
  select left(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g'), 60)
$$;

-- join an institution (staff join at once; a principal waits for the admin)
create or replace function public.inst_join(p_inst text, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
declare n text := public.inst_norm(p_inst);
begin
  if auth.uid() is null or not public.is_approved() then raise exception 'not approved'; end if;
  if length(n) < 2 or p_role not in ('principal', 'staff') then raise exception 'bad input'; end if;
  if (select count(*) from public.inst_members where user_id = auth.uid()) >= 10 then raise exception 'too many'; end if;
  insert into public.inst_members (inst, user_id, role, ok) values (n, auth.uid(), p_role, p_role = 'staff')
  on conflict (inst, user_id) do update set role = excluded.role, ok = case when excluded.role = 'staff' then true when public.inst_members.role = 'principal' then public.inst_members.ok else false end;
end $$;

-- names of institutions that have a verified principal (to pick the same spelling)
create or replace function public.inst_names()
returns table (inst text) language sql stable security definer set search_path = '' as $$
  select distinct m.inst from public.inst_members m where m.role = 'principal' and m.ok order by 1
$$;

create or replace function public.inst_is_principal(p_inst text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.inst_members m where m.inst = public.inst_norm(p_inst) and m.user_id = auth.uid() and m.role = 'principal' and m.ok)
$$;

-- the people of an institution
create or replace function public.inst_people(p_inst text)
returns table (user_id uuid, name text, email text, job text, role text, ok boolean, last_seen timestamptz, joined timestamptz, multi boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.inst_is_principal(p_inst) then raise exception 'not allowed'; end if;
  return query select m.user_id, coalesce(p.full_name, ''), coalesce(p.email, ''), p.job, m.role, m.ok, p.last_seen, m.created_at,
    (select count(*) from public.inst_members x where x.user_id = m.user_id and x.ok) > 1
  from public.inst_members m join public.profiles p on p.id = m.user_id
  where m.inst = public.inst_norm(p_inst) and m.ok order by m.role, p.full_name;
end $$;

-- the learners of the institution, read only
create or replace function public.inst_learners(p_inst text)
returns table (owner_id uuid, k text, v jsonb, updated_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare n text := public.inst_norm(p_inst);
begin
  if not public.inst_is_principal(n) then raise exception 'not allowed'; end if;
  return query select d.owner_id, d.k, d.v, d.updated_at from public.user_data d
  join public.inst_members m on m.user_id = d.owner_id and m.inst = n and m.ok
  where d.k like 'kx-class-%#%' and (
    public.inst_norm(d.v->>'inst') = n
    or (coalesce(d.v->>'inst', '') = '' and (select count(*) from public.inst_members x where x.user_id = d.owner_id and x.ok) = 1)
  );
end $$;

-- a principal removes a member from the institution
create or replace function public.inst_remove(p_inst text, p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.inst_is_principal(p_inst) or p_user = auth.uid() then raise exception 'not allowed'; end if;
  delete from public.inst_members where inst = public.inst_norm(p_inst) and user_id = p_user and role = 'staff';
end $$;

revoke all on function public.inst_join(text, text), public.inst_names(), public.inst_is_principal(text), public.inst_people(text), public.inst_learners(text), public.inst_remove(text, uuid), public.inst_norm(text) from public, anon;
grant execute on function public.inst_join(text, text), public.inst_is_principal(text), public.inst_people(text), public.inst_learners(text), public.inst_remove(text, uuid), public.inst_norm(text) to authenticated;
grant execute on function public.inst_names() to anon, authenticated;
