
-- sql19: a separate announcement image for phones
alter table public.announcements add column if not exists image_mobile_url text;
