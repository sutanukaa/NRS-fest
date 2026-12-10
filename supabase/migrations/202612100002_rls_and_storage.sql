-- =============================================================================
-- Migration 0002: Row Level Security (Non-Recursive) & Storage Bucket Setup
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Non-recursive Admin Verification Helper
-- SECURITY DEFINER bypasses RLS on admin_users inside this function so policies
-- checking public.is_admin() never trigger recursive RLS evaluation.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.id = auth.uid()
      AND lower(au.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- -----------------------------------------------------------------------------
-- 2. Enable RLS on every application table
-- -----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.festival_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Policies: admin_users (No self-registration; admins can read allowlist)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can read admin_users" ON public.admin_users;
CREATE POLICY "Admins can read admin_users"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. Policies: events (Public sees published only; admins have full CRUD)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read published events" ON public.events;
CREATE POLICY "Public can read published events"
  ON public.events
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "Admins can read all events" ON public.events;
CREATE POLICY "Admins can read all events"
  ON public.events
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert events" ON public.events;
CREATE POLICY "Admins can insert events"
  ON public.events
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update events" ON public.events;
CREATE POLICY "Admins can update events"
  ON public.events
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete events" ON public.events;
CREATE POLICY "Admins can delete events"
  ON public.events
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. Policies: festival_content (Public read; admin-only write)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read festival_content" ON public.festival_content;
CREATE POLICY "Public can read festival_content"
  ON public.festival_content
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert festival_content" ON public.festival_content;
CREATE POLICY "Admins can insert festival_content"
  ON public.festival_content
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update festival_content" ON public.festival_content;
CREATE POLICY "Admins can update festival_content"
  ON public.festival_content
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete festival_content" ON public.festival_content;
CREATE POLICY "Admins can delete festival_content"
  ON public.festival_content
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. Policies: media_assets (Public read; admin-only metadata management)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read media_assets" ON public.media_assets;
CREATE POLICY "Public can read media_assets"
  ON public.media_assets
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert media_assets" ON public.media_assets;
CREATE POLICY "Admins can insert media_assets"
  ON public.media_assets
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update media_assets" ON public.media_assets;
CREATE POLICY "Admins can update media_assets"
  ON public.media_assets
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete media_assets" ON public.media_assets;
CREATE POLICY "Admins can delete media_assets"
  ON public.media_assets
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. Supabase Storage Bucket: festival-media
-- Public read access for published website images; admin-only upload/update/delete.
-- 5 MB file size limit, image MIME types only.
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'festival-media',
  'festival-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view festival-media objects" ON storage.objects;
CREATE POLICY "Public can view festival-media objects"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'festival-media');

DROP POLICY IF EXISTS "Admins can upload festival-media objects" ON storage.objects;
CREATE POLICY "Admins can upload festival-media objects"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'festival-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can update festival-media objects" ON storage.objects;
CREATE POLICY "Admins can update festival-media objects"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'festival-media'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'festival-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete festival-media objects" ON storage.objects;
CREATE POLICY "Admins can delete festival-media objects"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'festival-media'
    AND public.is_admin()
  );
