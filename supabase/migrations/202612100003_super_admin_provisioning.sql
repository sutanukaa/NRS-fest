-- =============================================================================
-- Migration 0003: Initial Super Admins, Pending Invitations & Auto-Link Trigger
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Non-recursive Super Admin helper
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_super_admin()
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
      AND au.role = 'super_admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- -----------------------------------------------------------------------------
-- 2. Pending Administrator Invitations (Allowlist for pre-login provisioning)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (char_length(trim(email)) > 3),
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  claimed_at timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS admin_invitations_email_lower_idx
  ON public.admin_invitations (lower(email));

ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;

-- Only super_admins can view, create, update, or revoke invitations
DROP POLICY IF EXISTS "Super admins can manage admin_invitations" ON public.admin_invitations;
CREATE POLICY "Super admins can manage admin_invitations"
  ON public.admin_invitations
  FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- Allow super_admins to manage admin_users (insert, update, delete)
DROP POLICY IF EXISTS "Super admins can insert admin_users" ON public.admin_users;
CREATE POLICY "Super admins can insert admin_users"
  ON public.admin_users
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Super admins can update admin_users" ON public.admin_users;
CREATE POLICY "Super admins can update admin_users"
  ON public.admin_users
  FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Super admins can delete admin_users" ON public.admin_users;
CREATE POLICY "Super admins can delete admin_users"
  ON public.admin_users
  FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- -----------------------------------------------------------------------------
-- 3. Secure Server-Side Invitation Claim Function & Auth Trigger
-- Links a verified auth.users account to public.admin_users ONLY when its
-- normalized email matches an existing row in public.admin_invitations.
-- Never upgrades or downgrades an existing super_admin accidentally.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.claim_admin_invitation_for_user(
  target_user_id uuid,
  target_email text,
  email_verified_at timestamptz
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inv RECORD;
  normalized text;
BEGIN
  IF target_user_id IS NULL OR target_email IS NULL OR email_verified_at IS NULL THEN
    RETURN;
  END IF;

  normalized := lower(trim(target_email));

  SELECT id, role
  INTO inv
  FROM public.admin_invitations
  WHERE lower(email) = normalized
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  INSERT INTO public.admin_users (id, email, role)
  VALUES (target_user_id, normalized, inv.role)
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    role = CASE
      WHEN public.admin_users.role = 'super_admin' THEN 'super_admin'
      ELSE EXCLUDED.role
    END;

  UPDATE public.admin_invitations
  SET claimed_at = COALESCE(claimed_at, now())
  WHERE id = inv.id;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_admin_invitation_for_user(uuid, text, timestamptz) FROM PUBLIC;

-- RPC callable by an authenticated user to claim their own pre-invited email
CREATE OR REPLACE FUNCTION public.claim_my_admin_invitation()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid;
  u_email text;
  u_confirmed timestamptz;
BEGIN
  uid := auth.uid();
  IF uid IS NULL THEN
    RETURN false;
  END IF;

  SELECT email, email_confirmed_at
  INTO u_email, u_confirmed
  FROM auth.users
  WHERE id = uid;

  IF u_email IS NULL OR u_confirmed IS NULL THEN
    RETURN false;
  END IF;

  PERFORM public.claim_admin_invitation_for_user(uid, u_email, u_confirmed);

  RETURN EXISTS (
    SELECT 1 FROM public.admin_users WHERE id = uid
  );
END;
$$;

REVOKE ALL ON FUNCTION public.claim_my_admin_invitation() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_my_admin_invitation() TO authenticated;

-- Trigger on auth.users so first Google sign-in automatically provisions invited admins
CREATE OR REPLACE FUNCTION public.handle_auth_user_admin_link()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.claim_admin_invitation_for_user(
    NEW.id,
    NEW.email,
    NEW.email_confirmed_at
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_admin_link ON auth.users;
CREATE TRIGGER on_auth_user_admin_link
  AFTER INSERT OR UPDATE OF email_confirmed_at, email
  ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_auth_user_admin_link();

-- -----------------------------------------------------------------------------
-- 4. Seed Initial Super Admins (Idempotent)
-- - Creates pending invitations for both emails
-- - Immediately links any of the two that already exist in auth.users
-- -----------------------------------------------------------------------------
INSERT INTO public.admin_invitations (email, role)
VALUES
  ('sutanukachakraborty004@gmail.com', 'super_admin'),
  ('anamitraforwork@gmail.com', 'super_admin')
ON CONFLICT (email) DO UPDATE
SET role = 'super_admin';

-- Link any of these two accounts that have already signed in with verified email
DO $$
DECLARE
  u RECORD;
BEGIN
  FOR u IN
    SELECT id, email, email_confirmed_at
    FROM auth.users
    WHERE lower(email) IN (
      'sutanukachakraborty004@gmail.com',
      'anamitraforwork@gmail.com'
    )
      AND email_confirmed_at IS NOT NULL
  LOOP
    PERFORM public.claim_admin_invitation_for_user(
      u.id,
      u.email,
      u.email_confirmed_at
    );
  END LOOP;
END;
$$;
