-- =============================================================================
-- Migration 0005: Expand event categories for On Stage, Off Stage, Shows
-- =============================================================================

ALTER TABLE public.events
  DROP CONSTRAINT IF EXISTS events_category_check;

ALTER TABLE public.events
  ADD CONSTRAINT events_category_check
  CHECK (category IN ('on_stage', 'off_stage', 'shows', 'academic', 'cultural'));
