\set ON_ERROR_STOP 0
insert into auth.users values ('00000000-0000-0000-0000-00000000000c', 'teacher.c@example.com', now(), '{"full_name":"מורה ג"}');
-- fake admin: same email, not confirmed
insert into auth.users values ('00000000-0000-0000-0000-00000000000d', 'YZ28092000@gmail.com', null, '{}');
select 'profiles', count(*) from public.profiles;
set role authenticated;
-- B writes own rows
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into public.user_data (k, v) values ('kx-class-b#s1', '{"name":"תלמיד ב1"}'), ('slm_teachers', '{"__s":"{}"}');
select 'B sees own', count(*) from public.user_data;
-- B tries to write as C
insert into public.user_data (owner_id, k, v) values ('00000000-0000-0000-0000-00000000000c', 'hack', '{}');
select 'B sees profiles', count(*) from public.profiles;
update public.profiles set email = 'x@y.z' where id = '00000000-0000-0000-0000-00000000000b';
update public.profiles set full_name = 'שם חדש', last_seen = now() where id = '00000000-0000-0000-0000-00000000000b';
select 'B is_admin', public.is_admin();
-- C
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
insert into public.user_data (k, v) values ('kx-class-c#s1', '{"name":"תלמיד ג1"}');
select 'C sees', count(*) from public.user_data;
update public.user_data set v = '{"hacked":1}' where k = 'kx-class-b#s1';
delete from public.user_data where k = 'kx-class-b#s1';
-- unconfirmed fake admin
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select 'fake admin is_admin', public.is_admin();
select 'fake admin sees', count(*) from public.user_data;
-- real admin
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select 'admin is_admin', public.is_admin();
select 'admin sees data', count(*) from public.user_data;
select 'admin sees profiles', count(*) from public.profiles;
update public.user_data set v = '{"x":1}' where k = 'kx-class-b#s1';
-- anon
reset role; set role anon;
select 'anon', count(*) from public.user_data;
reset role;
select 'B row intact', v from public.user_data where k = 'kx-class-b#s1';
select 'B profile', email, full_name from public.profiles where id = '00000000-0000-0000-0000-00000000000b';
