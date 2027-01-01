-- =============================================================================
-- Migration 0006: Artist Carousel Slides Table & RLS Policies
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.artist_carousel (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 160),
  role text NOT NULL DEFAULT '',
  day_label text NOT NULL DEFAULT '',
  poster_url text NOT NULL CHECK (char_length(trim(poster_url)) > 0),
  storage_path text,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS artist_carousel_status_order_idx
  ON public.artist_carousel (status, display_order ASC, created_at ASC);

DROP TRIGGER IF EXISTS artist_carousel_set_updated_at ON public.artist_carousel;
CREATE TRIGGER artist_carousel_set_updated_at
  BEFORE UPDATE ON public.artist_carousel
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.artist_carousel ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published artist_carousel" ON public.artist_carousel;
CREATE POLICY "Public can read published artist_carousel"
  ON public.artist_carousel
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "Admins can read all artist_carousel" ON public.artist_carousel;
CREATE POLICY "Admins can read all artist_carousel"
  ON public.artist_carousel
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert artist_carousel" ON public.artist_carousel;
CREATE POLICY "Admins can insert artist_carousel"
  ON public.artist_carousel
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update artist_carousel" ON public.artist_carousel;
CREATE POLICY "Admins can update artist_carousel"
  ON public.artist_carousel
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete artist_carousel" ON public.artist_carousel;
CREATE POLICY "Admins can delete artist_carousel"
  ON public.artist_carousel
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
