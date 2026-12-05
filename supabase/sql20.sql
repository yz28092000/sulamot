
-- sql20: size of an image announcement on the site, in percent
alter table public.announcements add column if not exists ann_size smallint not null default 100 check (ann_size between 30 and 160);
