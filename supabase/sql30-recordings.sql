-- sql30: private "recordings" bucket (25 MB per file, audio only): <owner id>/<learner id>/<recording id>.<ext>
-- the owner, and staff the learner is shared with, may add and listen; the owner or the uploader may delete. (applied as sql30_learner_recordings_bucket)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recordings', 'recordings', false, 26214400, array['audio/*']) on conflict (id) do nothing;
create policy "recordings: add" on storage.objects for insert to authenticated with check (
  bucket_id = 'recordings' and (select public.is_approved()) and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.learner_shares s where s.member_id = (select auth.uid()) and s.owner_id::text = (storage.foldername(objects.name))[1] and split_part(s.k, '#', 2) = (storage.foldername(objects.name))[2])));
create policy "recordings: listen" on storage.objects for select to authenticated using (
  bucket_id = 'recordings' and (select public.is_approved()) and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.learner_shares s where s.member_id = (select auth.uid()) and s.owner_id::text = (storage.foldername(objects.name))[1] and split_part(s.k, '#', 2) = (storage.foldername(objects.name))[2])));
create policy "recordings: delete" on storage.objects for delete to authenticated using (
  bucket_id = 'recordings' and ((storage.foldername(name))[1] = (select auth.uid())::text or owner = (select auth.uid())));
