-- 003: Supabase Storage buckets and observed storage.objects policies.
-- Supabase's storage schema/tables must already exist in the target project.

INSERT INTO storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
VALUES
  (
    'experience-media',
    'experience-media',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
  ),
  (
    'payment-receipts',
    'payment-receipts',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "owners read own media" ON storage.objects;
CREATE POLICY "owners read own media"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'experience-media'
  AND (storage.foldername(name))[1] = (auth.uid())::text
);

DROP POLICY IF EXISTS "owners delete own media" ON storage.objects;
CREATE POLICY "owners delete own media"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'experience-media'
  AND (storage.foldername(name))[1] = (auth.uid())::text
);

-- Deliberately no client INSERT policy: media writes go through server routes.
-- payment-receipts has no client-facing storage policies in the captured state.
