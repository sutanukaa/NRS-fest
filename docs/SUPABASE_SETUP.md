# Supabase Backend & Admin CMS Setup Guide

## 1. Environment Variables
The application expects the following variable **names** in `.env.local` (never commit `.env.local` or service-role keys):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

---

## 2. Database Migrations
Run the version-controlled SQL migrations in order using either the **Supabase Dashboard → SQL Editor** or the Supabase CLI (`supabase db push`):

1. `supabase/migrations/202612100001_initial_schema.sql`
   - Creates `public.admin_users`, `public.events`, `public.festival_content`, and `public.media_assets`.
   - Adds primary/foreign keys, unique slug/key constraints, indexes, check constraints, and `updated_at` triggers.
2. `supabase/migrations/202612100002_rls_and_storage.sql`
   - Creates the non-recursive `public.is_admin()` (`SECURITY DEFINER`) helper function.
   - Enables Row Level Security (RLS) on all 4 tables.
   - Creates public-read (published-only for `events`) and admin-only write/delete policies.
   - Creates the `festival-media` Storage bucket (public read, 5 MB file limit, JPEG/PNG/WebP/GIF whitelist) and Storage RLS policies.
3. `supabase/migrations/202612100003_super_admin_provisioning.sql`
   - Adds `public.is_super_admin()`, `public.admin_invitations`, and the verified-email auto-linking trigger + `claim_my_admin_invitation()` RPC.
   - Seeds the two initial `super_admin` allowlist entries (`sutanukachakraborty004@gmail.com` and `anamitraforwork@gmail.com`), linking any existing verified `auth.users` row immediately and keeping un-signed-in accounts pending until their first verified Google login.

---

## 3. Google OAuth Configuration in Supabase
1. In **Google Cloud Console**:
   - Create or select an OAuth 2.0 Client ID (Web application).
   - Add your Supabase callback URL as an Authorised Redirect URI:
     `https://<YOUR-PROJECT-REF>.supabase.co/auth/v1/callback`
2. In **Supabase Dashboard → Authentication → Providers → Google**:
   - Enable the Google provider and paste your Google Client ID and Client Secret.
3. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to your local or production origin (e.g. `http://localhost:3000`).
   - Add **Redirect URLs**:
     - `http://localhost:3000/auth/callback`
     - `https://<YOUR-PRODUCTION-DOMAIN>/auth/callback`

---

## 4. Adding Authorised Administrators
Self-registration is intentionally disabled. An authenticated Google account receives `/admin/denied` unless it is explicitly present in `public.admin_users`.

To authorise an administrator:
1. Have the administrator attempt to sign in once at `/admin/login` (they will land on `/admin/denied`, which creates their verified `auth.users` record).
2. In **Supabase Dashboard → SQL Editor**, run:
   ```sql
   INSERT INTO public.admin_users (id, email, role)
   SELECT id, lower(email), 'admin'
   FROM auth.users
   WHERE lower(email) = lower('organiser@example.com')
   ON CONFLICT (id) DO NOTHING;
   ```
3. Have the administrator refresh `/admin` — they now have full CMS access.

---

## 5. Storage Bucket & Policies (`festival-media`)
Migration `0002` provisions the `festival-media` bucket automatically with:
- **Public read** for website images (`bucket_id = 'festival-media'`).
- **Admin-only** `INSERT`, `UPDATE`, and `DELETE` via `public.is_admin()`.
- **File size limit:** 5 MB (`5242880` bytes).
- **Allowed MIME types:** `image/jpeg`, `image/png`, `image/webp`, `image/gif`.

---

## 6. Verification Checklist
After completing the external Supabase Dashboard steps above:
1. **Unauthenticated `/admin` access:** Visiting `/admin` redirects to `/admin/login`.
2. **Unauthorised Google account:** Signing in with a non-allowlisted Google account redirects to `/admin/denied`.
3. **Published vs Draft `events`:** Anon queries return only `status = 'published'` rows; drafts are hidden until published.
4. **Admin CRUD:** Create, edit, publish/unpublish, and delete events in `/admin/events`; refresh to verify persistence.
5. **Media upload restrictions:** Uploading >5 MB or non-image files is rejected; valid images appear in `/admin/media` and can be selected in the Event Editor.
6. **Homepage Content:** Editing a section in `/admin/pages` persists to `festival_content` across page reloads.
