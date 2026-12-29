-- sql33: documents for the learner's staff and worksheets sent to the learner (PDF), in the same private bucket and with the same rules
update storage.buckets set allowed_mime_types = array['audio/*', 'image/jpeg', 'image/png', 'image/webp', 'application/pdf'] where id = 'recordings';
