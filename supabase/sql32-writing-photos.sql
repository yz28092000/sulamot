-- sql32: photos of handwriting are kept beside the recordings, in the same private bucket and with the same rules (owner and the learner's staff only)
update storage.buckets set allowed_mime_types = array['audio/*', 'image/jpeg', 'image/png', 'image/webp'] where id = 'recordings';
