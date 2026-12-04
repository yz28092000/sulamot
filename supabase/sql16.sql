-- 16. Roles: parent, teacher, special-education teacher, speech therapist, occupational therapist
alter table public.profiles add column if not exists job text;
alter table public.profiles drop constraint if exists profiles_job_check;
alter table public.profiles add constraint profiles_job_check check (job is null or job in ('parent', 'teacher', 'sped', 'slp', 'ot'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, status, status_at, provider, job)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    case when lower(new.email) = 'yz28092000@gmail.com' then 'approved' else 'pending' end,
    now(),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    case when new.raw_user_meta_data ->> 'job' in ('parent', 'teacher', 'sped', 'slp', 'ot') then new.raw_user_meta_data ->> 'job' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- each account sets its own role (and nothing else) here
create or replace function public.set_my_job(p_job text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_job is null or p_job not in ('parent', 'teacher', 'sped', 'slp', 'ot') then raise exception 'bad job'; end if;
  update public.profiles set job = p_job where id = auth.uid();
end $$;
revoke all on function public.set_my_job(text) from public, anon;
grant execute on function public.set_my_job(text) to authenticated;

-- the learner's team, with roles: the owner sees emails, members see names and roles only
create or replace function public.learner_team(p_owner uuid, p_k text)
returns table (member_id uuid, name text, email text, job text, is_owner boolean)
language sql stable security definer set search_path = '' as $$
  with ok as (
    select 1 where public.is_approved() and (auth.uid() = p_owner or exists (
      select 1 from public.learner_shares s where s.owner_id = p_owner and s.k = p_k and s.member_id = auth.uid()))
  )
  select p.id, coalesce(p.full_name, ''), case when auth.uid() = p_owner then p.email end, p.job, true
    from public.profiles p, ok where p.id = p_owner
  union all
  select p.id, coalesce(p.full_name, ''), case when auth.uid() = p_owner then p.email end, p.job, false
    from public.learner_shares s join public.profiles p on p.id = s.member_id, ok
    where s.owner_id = p_owner and s.k = p_k;
$$;
revoke all on function public.learner_team(uuid, text) from public, anon;
grant execute on function public.learner_team(uuid, text) to authenticated;

drop function if exists public.my_shared_learners();
create function public.my_shared_learners()
returns table (owner_id uuid, k text, v jsonb, owner_name text, owner_job text) language sql stable security definer set search_path = '' as $$
  select s.owner_id, s.k, d.v, coalesce(p.full_name, ''), p.job from public.learner_shares s
  join public.user_data d on d.owner_id = s.owner_id and d.k = s.k
  left join public.profiles p on p.id = s.owner_id
  where s.member_id = auth.uid() and public.is_approved();
$$;
revoke all on function public.my_shared_learners() from public, anon;
grant execute on function public.my_shared_learners() to authenticated;
