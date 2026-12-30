-- Google sign-in: a person who has no account yet fills in the registration form after choosing the Google account.
-- status 'new' = an account that did not go through a registration form yet. The form after Google (function google-join) turns it into 'pending'
-- or 'approved'; the personal link (join-complete) into 'approved'. An account opened directly at the auth address stays 'new': it opens nothing and
-- the admin is not asked about it, so nobody can wait with a password of his own on somebody else's address.
alter table public.profiles drop constraint if exists profiles_status_chk;
alter table public.profiles add constraint profiles_status_chk check (status in ('new', 'pending', 'approved', 'blocked'));

-- a principal could not be saved: the role was missing from the check
alter table public.profiles drop constraint if exists profiles_job_check;
alter table public.profiles add constraint profiles_job_check check (job is null or job in ('parent', 'teacher', 'sped', 'slp', 'ot', 'principal'));

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path to '' as $function$
begin
  insert into public.profiles (id, email, full_name, status, status_at, provider, job)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    case when lower(new.email) = 'yz28092000@gmail.com' then 'approved' else 'new' end,
    now(),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    case when new.raw_user_meta_data ->> 'job' in ('parent', 'teacher', 'sped', 'slp', 'ot') then new.raw_user_meta_data ->> 'job' end
  )
  on conflict (id) do nothing;
  return new;
end;
$function$;

-- the admin hears about a new person only after the form was sent
create or replace function public.wa_tg() returns trigger language plpgsql security definer set search_path to 'public' as $function$
begin
  if tg_table_name = 'profiles' then
    if new.status <> 'new' and (tg_op = 'INSERT' or old.status = 'new') then
      perform public.wa_post(jsonb_build_object('type','signup','id',new.id));
    end if;
  elsif tg_table_name = 'join_requests' then
    if tg_op = 'INSERT' then
      perform public.wa_post(jsonb_build_object('type','join','id',new.id));
    elsif new.done_at is not null and old.done_at is null then
      perform public.wa_post(jsonb_build_object('type','join_done','id',new.id));
    end if;
  elsif tg_table_name = 'feedback' then
    perform public.wa_post(jsonb_build_object('type','feedback','id',new.id));
  elsif tg_table_name = 'usage_events' then
    if new.role in ('teacher','student') and new.sid is not null
       and not exists (select 1 from public.usage_events e where e.sid = new.sid and e.role = new.role and e.id < new.id) then
      perform public.wa_post(jsonb_build_object('type','login','id',new.id));
    end if;
  end if;
  return null;
end $function$;
drop trigger if exists wa_profiles on public.profiles;
create trigger wa_profiles after insert or update of status on public.profiles for each row execute function public.wa_tg();
