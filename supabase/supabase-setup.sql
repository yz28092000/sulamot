-- =====================================================================
--  סולמאות · הגדרת Supabase
--  מריצים את כל הקובץ פעם אחת: Supabase ← SQL Editor ← New query ← Run
--  אפשר להריץ שוב בבטחה (הקובץ לא מוחק נתונים).
--  מייל המנהל: yz28092000@gmail.com
--  (אם תרצו מנהל אחר, מחליפים את הכתובת בפונקציה is_admin למטה,
--   וגם בשורה ADMIN בתחילת קובץ התוכנה)
-- =====================================================================

-- ---------- 1. פרופיל לכל משתמש (נוצר אוטומטית בהרשמה) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text not null default '',
  created_at  timestamptz not null default now(),
  last_seen   timestamptz
);

-- ---------- 2. כל הנתונים של כל משתמש ----------
-- כל שורה היא פריט אחד של המשתמש: תלמיד אחד עם כל ההיסטוריה שלו,
-- הערכה, הגדרות הכיתה וכו'. המפתח k ייחודי לכל משתמש.
create table if not exists public.user_data (
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  k           text not null check (char_length(k) between 1 and 300),
  v           jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (owner_id, k)
);
create index if not exists user_data_updated_idx on public.user_data (updated_at desc);

-- ---------- 3. מי המנהל ----------
-- המנהל מזוהה לפי המייל בטבלת המשתמשים של Supabase (לא לפי מה שהדפדפן שולח),
-- ורק אחרי שהמייל אושר. כך אי אפשר "להתחזות" למנהל.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and lower(u.email) = 'yz28092000@gmail.com'
      and u.email_confirmed_at is not null
  );
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- 4. יצירת פרופיל אוטומטית לכל נרשם חדש ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- משתמשים שנרשמו לפני הרצת הקובץ מקבלים פרופיל עכשיו
insert into public.profiles (id, email, full_name)
select u.id, u.email, coalesce(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
on conflict (id) do nothing;

-- ---------- 5. זמן עדכון אוטומטי ----------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists user_data_touch on public.user_data;
create trigger user_data_touch
  before insert or update on public.user_data
  for each row execute function public.touch_updated_at();

-- ---------- 6. אבטחה: Row Level Security ----------
alter table public.profiles  enable row level security;
alter table public.user_data enable row level security;

-- מבקרים שלא נכנסו לא רואים ולא כותבים כלום
revoke all on public.profiles  from anon;
revoke all on public.user_data from anon;

-- משתמש מחובר: מותר לו לעדכן בפרופיל רק את השם ואת זמן הכניסה האחרון (לא את המייל)
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, last_seen) on public.profiles to authenticated;

grant select, insert, update, delete on public.user_data to authenticated;

-- מחיקה ויצירה מחדש של המדיניות, כדי שאפשר יהיה להריץ שוב
drop policy if exists "profiles: read own, admin reads all" on public.profiles;
drop policy if exists "profiles: update own"               on public.profiles;
drop policy if exists "user_data: read own, admin reads all" on public.user_data;
drop policy if exists "user_data: insert own"                on public.user_data;
drop policy if exists "user_data: update own"                on public.user_data;
drop policy if exists "user_data: delete own"                on public.user_data;

-- פרופילים: כל אחד רואה רק את עצמו; המנהל רואה את כולם
create policy "profiles: read own, admin reads all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- נתונים: כל אחד קורא וכותב רק את השורות שלו; המנהל קורא את כולן (בלי לשנות)
create policy "user_data: read own, admin reads all"
  on public.user_data for select to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_admin()));

create policy "user_data: insert own"
  on public.user_data for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "user_data: update own"
  on public.user_data for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "user_data: delete own"
  on public.user_data for delete to authenticated
  using (owner_id = (select auth.uid()));

-- ---------- 7. הודעות בין המנהל למורים ----------
-- כל הודעה שייכת לשיחה של מורה אחד (owner_id). המורה רואה רק את השיחה שלו עם המנהל,
-- והמנהל רואה את כל השיחות ויכול לכתוב לכולם.
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users (id) on delete cascade,
  from_admin  boolean not null default false,
  sender_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 2000),
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);
create index if not exists messages_owner_idx on public.messages (owner_id, created_at);
alter table public.messages enable row level security;
revoke all on public.messages from anon;
revoke all on public.messages from authenticated;
grant select, delete on public.messages to authenticated;
grant insert (owner_id, from_admin, sender_id, body) on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;

drop policy if exists "messages: read own conversation, admin reads all" on public.messages;
drop policy if exists "messages: write"                                   on public.messages;
drop policy if exists "messages: mark read"                               on public.messages;
drop policy if exists "messages: admin deletes"                           on public.messages;

create policy "messages: read own conversation, admin reads all"
  on public.messages for select to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_admin()));

-- מורה כותב רק בשיחה של עצמו; רק המנהל יכול לכתוב כ"מנהל"
create policy "messages: write"
  on public.messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and ((not from_admin and owner_id = (select auth.uid()))
         or (from_admin and (select public.is_admin())))
  );

-- סימון "נקרא": המורה מסמן הודעות מהמנהל, והמנהל מסמן הודעות מהמורים
create policy "messages: mark read"
  on public.messages for update to authenticated
  using ((owner_id = (select auth.uid()) and from_admin) or ((select public.is_admin()) and not from_admin))
  with check ((owner_id = (select auth.uid()) and from_admin) or ((select public.is_admin()) and not from_admin));

create policy "messages: admin deletes"
  on public.messages for delete to authenticated
  using ((select public.is_admin()));

-- ---------- 8. הזמנות: רשימת כתובות שהמנהל שולח להן את הקישור ----------
create table if not exists public.invites (
  id          uuid primary key default gen_random_uuid(),
  email       text not null check (char_length(email) between 3 and 200),
  name        text not null default '' check (char_length(name) <= 120),
  sent_at     timestamptz,
  created_at  timestamptz not null default now()
);
create unique index if not exists invites_email_uq on public.invites (lower(email));
alter table public.invites enable row level security;
revoke all on public.invites from anon;
revoke all on public.invites from authenticated;
grant select, insert, update, delete on public.invites to authenticated;
drop policy if exists "invites: admin only" on public.invites;
create policy "invites: admin only"
  on public.invites for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------- 9. פניות, הארות והערות (כל אחד שולח, רק המנהל קורא) ----------
create table if not exists public.feedback (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  user_id     uuid default auth.uid() references auth.users (id) on delete set null,
  name        text not null check (char_length(btrim(name)) between 1 and 120),
  role        text not null check (char_length(btrim(role)) between 1 and 120),
  email       text check (email is null or char_length(email) <= 200),
  phone       text check (phone is null or char_length(phone) <= 40),
  rating      smallint check (rating is null or rating between 1 and 5),
  body        text not null default '' check (char_length(body) <= 4000),
  handled_at  timestamptz,
  check (rating is not null or char_length(btrim(body)) > 0)
);
create index if not exists feedback_created_idx on public.feedback (created_at desc);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon;
revoke all on public.feedback from authenticated;
grant insert (name, role, email, phone, rating, body, user_id) on public.feedback to anon, authenticated;
grant select, delete on public.feedback to authenticated;
grant update (handled_at) on public.feedback to authenticated;
drop policy if exists "feedback: anyone can send" on public.feedback;
drop policy if exists "feedback: admin reads" on public.feedback;
drop policy if exists "feedback: admin marks handled" on public.feedback;
drop policy if exists "feedback: admin deletes" on public.feedback;
create policy "feedback: anyone can send"
  on public.feedback for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
create policy "feedback: admin reads"
  on public.feedback for select to authenticated
  using ((select public.is_admin()));
create policy "feedback: admin marks handled"
  on public.feedback for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "feedback: admin deletes"
  on public.feedback for delete to authenticated
  using ((select public.is_admin()));

-- ---------- 10. סטטיסטיקת שימוש: אילו מסכים נפתחו (בלי כתובת IP), רק המנהל קורא ----------
create table if not exists public.usage_events (
  id       bigint generated always as identity primary key,
  at       timestamptz not null default now(),
  user_id  uuid default auth.uid() references auth.users (id) on delete set null,
  sid      text not null check (char_length(sid) between 6 and 40),
  view     text not null check (char_length(view) between 1 and 40),
  detail   text check (detail is null or char_length(detail) <= 120),
  dev      text check (dev is null or dev in ('m', 't', 'd')),
  role     text check (role is null or char_length(role) <= 20)
);
create index if not exists usage_events_at_idx on public.usage_events (at desc);
alter table public.usage_events enable row level security;
revoke all on public.usage_events from anon;
revoke all on public.usage_events from authenticated;
grant insert (sid, view, detail, dev, role, user_id) on public.usage_events to anon, authenticated;
grant select, delete on public.usage_events to authenticated;
drop policy if exists "usage: anyone records" on public.usage_events;
drop policy if exists "usage: admin reads" on public.usage_events;
drop policy if exists "usage: admin deletes" on public.usage_events;
create policy "usage: anyone records"
  on public.usage_events for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
create policy "usage: admin reads"
  on public.usage_events for select to authenticated
  using ((select public.is_admin()));
create policy "usage: admin deletes"
  on public.usage_events for delete to authenticated
  using ((select public.is_admin()));

-- ---------- 11. אישור מנהל לכל חשבון חדש ----------
alter table public.profiles add column if not exists status text not null default 'pending';
alter table public.profiles add column if not exists status_at timestamptz;
alter table public.profiles add column if not exists provider text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_status_chk') then
    alter table public.profiles add constraint profiles_status_chk check (status in ('pending', 'approved', 'blocked'));
  end if;
end $$;
update public.profiles set status = 'approved', status_at = now() where lower(email) = 'yz28092000@gmail.com';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, status, status_at, provider)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    case when lower(new.email) = 'yz28092000@gmail.com' then 'approved' else 'pending' end,
    now(),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.is_approved()
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_admin() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.status = 'approved');
$$;
revoke all on function public.is_approved() from public, anon;
grant execute on function public.is_approved() to authenticated;

create or replace function public.admin_set_status(target uuid, new_status text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if new_status not in ('pending', 'approved', 'blocked') then raise exception 'bad status'; end if;
  update public.profiles set status = new_status, status_at = now() where id = target;
end;
$$;
revoke all on function public.admin_set_status(uuid, text) from public, anon;
grant execute on function public.admin_set_status(uuid, text) to authenticated;

-- חשבון שלא אושר לא קורא ולא כותב נתוני למידה והודעות
drop policy if exists "user_data: read own, admin reads all" on public.user_data;
drop policy if exists "user_data: insert own" on public.user_data;
drop policy if exists "user_data: update own" on public.user_data;
drop policy if exists "user_data: delete own" on public.user_data;
create policy "user_data: read own, admin reads all" on public.user_data for select to authenticated
  using ((owner_id = (select auth.uid()) and (select public.is_approved())) or (select public.is_admin()));
create policy "user_data: insert own" on public.user_data for insert to authenticated
  with check (owner_id = (select auth.uid()) and (select public.is_approved()));
create policy "user_data: update own" on public.user_data for update to authenticated
  using (owner_id = (select auth.uid()) and (select public.is_approved()))
  with check (owner_id = (select auth.uid()) and (select public.is_approved()));
create policy "user_data: delete own" on public.user_data for delete to authenticated
  using (owner_id = (select auth.uid()) and (select public.is_approved()));
drop policy if exists "messages: read own conversation, admin reads all" on public.messages;
drop policy if exists "messages: write" on public.messages;
create policy "messages: read own conversation, admin reads all" on public.messages for select to authenticated
  using ((owner_id = (select auth.uid()) and (select public.is_approved())) or (select public.is_admin()));
create policy "messages: write" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid())
    and ((not from_admin and owner_id = (select auth.uid()) and (select public.is_approved()))
         or (from_admin and (select public.is_admin()))));

-- ---------- 12. הגדרות התוכנה, מודעות במסך הבית ותמונות ----------
create table if not exists public.app_config (
  key text primary key check (char_length(key) between 1 and 60),
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.app_config enable row level security;
revoke all on public.app_config from anon, authenticated;
grant select on public.app_config to anon, authenticated;
grant insert, update, delete on public.app_config to authenticated;
drop policy if exists "config: everyone reads" on public.app_config;
drop policy if exists "config: admin writes" on public.app_config;
create policy "config: everyone reads" on public.app_config for select to anon, authenticated using (true);
create policy "config: admin writes" on public.app_config for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null default '' check (char_length(title) <= 120),
  body text not null default '' check (char_length(body) <= 2000),
  image_url text check (image_url is null or char_length(image_url) <= 600),
  link_url text check (link_url is null or link_url ~ '^https://' and char_length(link_url) <= 600),
  active boolean not null default true,
  public_too boolean not null default true,
  sort integer not null default 0,
  until date,
  check (char_length(btrim(title)) > 0 or char_length(btrim(body)) > 0 or image_url is not null)
);
alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
drop policy if exists "ann: visitors read public active" on public.announcements;
drop policy if exists "ann: users read active, admin reads all" on public.announcements;
drop policy if exists "ann: admin writes" on public.announcements;
create policy "ann: visitors read public active" on public.announcements for select to anon
  using (active and public_too and (until is null or until >= current_date));
create policy "ann: users read active, admin reads all" on public.announcements for select to authenticated
  using ((active and (until is null or until >= current_date)) or (select public.is_admin()));
create policy "ann: admin writes" on public.announcements for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
drop policy if exists "media: admin uploads" on storage.objects;
drop policy if exists "media: admin updates" on storage.objects;
drop policy if exists "media: admin deletes" on storage.objects;
create policy "media: admin uploads" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin updates" on storage.objects for update to authenticated using (bucket_id = 'media' and (select public.is_admin())) with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media: admin deletes" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));

-- =====================================================================
--  סוף. בדיקה מהירה אחרי ההרצה (לא חובה):
--  select tablename, rowsecurity from pg_tables where schemaname = 'public';
--  ארבע הטבלאות (profiles, user_data, messages, invites) צריכות להופיע עם rowsecurity = true
-- =====================================================================

-- 13. Messages: teachers delete their own messages, voice messages (private "voice" bucket)
alter table public.messages add column if not exists audio text;
grant insert (audio) on public.messages to authenticated;
alter table public.messages drop constraint if exists messages_audio_check;
alter table public.messages add constraint messages_audio_check check (
  audio is null or (
    audio ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$' and split_part(audio, '/', 1) = owner_id::text
  )
);

drop policy if exists "messages: teacher deletes own" on public.messages;
create policy "messages: teacher deletes own" on public.messages for delete to authenticated
  using (owner_id = (select auth.uid()) and sender_id = (select auth.uid()) and not from_admin and (select public.is_approved()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice', 'voice', false, 3145728, array['audio/*'])
on conflict (id) do update set public = false, file_size_limit = 3145728, allowed_mime_types = array['audio/*'];

drop policy if exists "voice: upload to own conversation" on storage.objects;
create policy "voice: upload to own conversation" on storage.objects for insert to authenticated
  with check (bucket_id = 'voice' and (
    ((storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_approved()))
    or (select public.is_admin())
  ));

drop policy if exists "voice: listen in own conversation" on storage.objects;
create policy "voice: listen in own conversation" on storage.objects for select to authenticated
  using (bucket_id = 'voice' and (
    ((storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_approved()))
    or (select public.is_admin())
  ));

drop policy if exists "voice: delete own recordings" on storage.objects;
create policy "voice: delete own recordings" on storage.objects for delete to authenticated
  using (bucket_id = 'voice' and (owner = (select auth.uid()) or (select public.is_admin())));

-- 14. End-to-end encrypted messages
-- Each user has an ECDH key pair. The public key is here; the private key never leaves the browser
-- except wrapped (AES-GCM) with a key derived from the user's login password (PBKDF2), in msg_vault.
create table if not exists public.msg_pubkeys (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  pub jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists msg_pubkeys_user_idx on public.msg_pubkeys (user_id, id desc);
alter table public.msg_pubkeys enable row level security;

create table if not exists public.msg_vault (
  user_id uuid primary key references auth.users(id) on delete cascade,
  key_id bigint not null references public.msg_pubkeys(id) on delete cascade,
  wrapped text not null check (char_length(wrapped) <= 2000),
  salt text not null check (char_length(salt) <= 100),
  iv text not null check (char_length(iv) <= 100),
  iters int not null default 310000 check (iters between 100000 and 5000000),
  updated_at timestamptz not null default now()
);
alter table public.msg_vault enable row level security;

create or replace function public.admin_uid()
returns uuid language sql stable security definer set search_path = '' as $$
  select u.id from auth.users u where lower(u.email) = 'yz28092000@gmail.com' and u.email_confirmed_at is not null limit 1;
$$;
revoke all on function public.admin_uid() from public, anon;
grant execute on function public.admin_uid() to authenticated;

-- the admin's newest public key, for approved teachers who write to the admin
create or replace function public.admin_msg_key()
returns table (id bigint, pub jsonb) language sql stable security definer set search_path = '' as $$
  select k.id, k.pub from public.msg_pubkeys k
  where k.user_id = public.admin_uid() and (public.is_approved() or public.is_admin())
  order by k.id desc limit 1;
$$;
revoke all on function public.admin_msg_key() from public, anon;
grant execute on function public.admin_msg_key() to authenticated;

drop policy if exists "msg_pubkeys: read" on public.msg_pubkeys;
create policy "msg_pubkeys: read" on public.msg_pubkeys for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin())
         or (user_id = (select public.admin_uid()) and (select public.is_approved())));
drop policy if exists "msg_pubkeys: add own" on public.msg_pubkeys;
create policy "msg_pubkeys: add own" on public.msg_pubkeys for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "msg_vault: own" on public.msg_vault;
create policy "msg_vault: own" on public.msg_vault for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.msg_pubkeys from anon, authenticated;
revoke all on public.msg_vault from anon, authenticated;
grant select on public.msg_pubkeys to authenticated;
grant insert (user_id, pub) on public.msg_pubkeys to authenticated;
grant select, delete on public.msg_vault to authenticated;
grant insert (user_id, key_id, wrapped, salt, iv, iters, updated_at), update (key_id, wrapped, salt, iv, iters, updated_at) on public.msg_vault to authenticated;

-- encrypted bodies are longer than the text they carry (the app still limits the text to 2000 characters)
alter table public.messages drop constraint if exists messages_body_check;
alter table public.messages add constraint messages_body_check check (char_length(body) between 1 and 12000);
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

-- sql19: a separate announcement image for phones
alter table public.announcements add column if not exists image_mobile_url text;

-- sql20: size of an image announcement on the site, in percent
alter table public.announcements add column if not exists ann_size smallint not null default 100 check (ann_size between 30 and 160);
