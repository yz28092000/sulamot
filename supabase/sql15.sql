-- 15. Sharing a learner with other staff (special-education teacher, speech therapist, homeroom teacher)
-- The learner's row stays with the teacher who created it. A shared staff member reads and updates
-- that one row only through the functions below, and only while the share exists.
create table if not exists public.learner_shares (
  owner_id uuid not null references auth.users(id) on delete cascade,
  k text not null check (k like 'kx-class-%#%' and char_length(k) <= 200),
  member_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner_id, k, member_id),
  check (owner_id <> member_id)
);
create index if not exists learner_shares_member_idx on public.learner_shares (member_id);
alter table public.learner_shares enable row level security;
revoke all on public.learner_shares from anon, authenticated;
grant select, delete on public.learner_shares to authenticated;
drop policy if exists "learner_shares: see own" on public.learner_shares;
create policy "learner_shares: see own" on public.learner_shares for select to authenticated
  using (owner_id = (select auth.uid()) or member_id = (select auth.uid()));
drop policy if exists "learner_shares: owner or member removes" on public.learner_shares;
create policy "learner_shares: owner or member removes" on public.learner_shares for delete to authenticated
  using (owner_id = (select auth.uid()) or member_id = (select auth.uid()));

-- owner shares one learner with an approved account, by email
create or replace function public.share_learner(p_k text, p_email text)
returns text language plpgsql security definer set search_path = '' as $$
declare m uuid; nm text;
begin
  if not public.is_approved() then raise exception 'not approved'; end if;
  if not exists (select 1 from public.user_data d where d.owner_id = auth.uid() and d.k = p_k) then raise exception 'no such learner'; end if;
  select p.id, coalesce(p.full_name, '') into m, nm from public.profiles p where lower(p.email) = lower(trim(p_email)) and p.status = 'approved' limit 1;
  if m is null then return 'not_found'; end if;
  if m = auth.uid() then return 'self'; end if;
  insert into public.learner_shares (owner_id, k, member_id) values (auth.uid(), p_k, m) on conflict do nothing;
  return nm;
end $$;
revoke all on function public.share_learner(text, text) from public, anon;
grant execute on function public.share_learner(text, text) to authenticated;

-- owner: who this learner is shared with
create or replace function public.learner_share_list(p_k text)
returns table (member_id uuid, name text, email text) language sql stable security definer set search_path = '' as $$
  select s.member_id, coalesce(p.full_name, ''), p.email from public.learner_shares s join public.profiles p on p.id = s.member_id
  where s.owner_id = auth.uid() and s.k = p_k order by s.created_at;
$$;
revoke all on function public.learner_share_list(text) from public, anon;
grant execute on function public.learner_share_list(text) to authenticated;

-- member: the learners shared with me, with their data
create or replace function public.my_shared_learners()
returns table (owner_id uuid, k text, v jsonb, owner_name text) language sql stable security definer set search_path = '' as $$
  select s.owner_id, s.k, d.v, coalesce(p.full_name, '') from public.learner_shares s
  join public.user_data d on d.owner_id = s.owner_id and d.k = s.k
  left join public.profiles p on p.id = s.owner_id
  where s.member_id = auth.uid() and public.is_approved();
$$;
revoke all on function public.my_shared_learners() from public, anon;
grant execute on function public.my_shared_learners() to authenticated;

-- member: save changes to a learner shared with me
create or replace function public.update_shared_learner(p_owner uuid, p_k text, p_v jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_approved() then return false; end if;
  if not exists (select 1 from public.learner_shares s where s.owner_id = p_owner and s.k = p_k and s.member_id = auth.uid()) then return false; end if;
  if octet_length(p_v::text) > 2000000 then return false; end if;
  update public.user_data set v = p_v, updated_at = now() where owner_id = p_owner and k = p_k;
  return found;
end $$;
revoke all on function public.update_shared_learner(uuid, text, jsonb) from public, anon;
grant execute on function public.update_shared_learner(uuid, text, jsonb) to authenticated;
