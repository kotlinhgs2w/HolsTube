-- Run in the Supabase SQL Editor.
-- Public reads are needed for video playback. Uploads are created by the
-- HolsTube server with the service-role key after Firebase token verification.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'holstube-videos',
  'holstube-videos',
  true,
  52428800,
  array['video/mp4', 'video/webm']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Do not add a public INSERT policy: uploads must go through
-- /api/uploads/sign, which verifies the user's Firebase ID token.
