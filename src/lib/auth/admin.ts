import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminUserRow } from "@/types/database";

export interface VerifiedAdminSession {
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  userId: string;
  email: string;
  admin: AdminUserRow;
}

/**
 * Verifies the current Supabase user on the server and checks membership in
 * the `admin_users` table (claiming a matching verified invitation if present).
 * Never trusts client-supplied email or role claims.
 */
export async function getAdminSession(): Promise<{
  status: "unauthenticated" | "denied" | "authorized";
  session?: VerifiedAdminSession;
  email?: string;
}> {
  try {
    await connection();
  } catch {
    // connection() is only needed during Server Component rendering, not Server Actions
  }
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "unauthenticated" };
  }

  const normalizedEmail = user.email?.trim().toLowerCase();
  const emailVerified = Boolean(user.email_confirmed_at);

  if (!normalizedEmail || !emailVerified) {
    return { status: "denied", email: normalizedEmail };
  }

  let { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("id, email, role, created_at")
    .eq("id", user.id)
    .maybeSingle<AdminUserRow>();

  // If not yet in admin_users, attempt to claim a pre-seeded invitation
  // via the SECURITY DEFINER RPC (checks auth.uid() & email_confirmed_at in DB).
  if (!adminRow && !adminError) {
    const { data: claimed } = await supabase.rpc("claim_my_admin_invitation");
    if (claimed) {
      const retry = await supabase
        .from("admin_users")
        .select("id, email, role, created_at")
        .eq("id", user.id)
        .maybeSingle<AdminUserRow>();
      adminRow = retry.data;
      adminError = retry.error;
    }
  }

  if (
    adminError ||
    !adminRow ||
    adminRow.email.trim().toLowerCase() !== normalizedEmail
  ) {
    return { status: "denied", email: normalizedEmail };
  }

  return {
    status: "authorized",
    session: {
      supabase,
      userId: user.id,
      email: normalizedEmail,
      admin: adminRow,
    },
  };
}

/**
 * Server Component guard for all protected /admin pages.
 */
export async function requireAdmin(): Promise<VerifiedAdminSession> {
  const result = await getAdminSession();

  if (result.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (result.status === "denied" || !result.session) {
    redirect("/admin/denied");
  }

  return result.session;
}

/**
 * Server Component guard for super_admin-only pages (e.g. /admin/admins).
 */
export async function requireSuperAdmin(): Promise<VerifiedAdminSession> {
  const session = await requireAdmin();
  if (session.admin.role !== "super_admin") {
    redirect("/admin");
  }
  return session;
}

/**
 * Server Action / Route Handler guard for any admin mutation.
 */
export async function assertAdmin(): Promise<VerifiedAdminSession> {
  const result = await getAdminSession();
  if (result.status !== "authorized" || !result.session) {
    throw new Error("Unauthorized: verified administrator access required.");
  }
  return result.session;
}

/**
 * Server Action / Route Handler guard for super_admin-only mutations.
 */
export async function assertSuperAdmin(): Promise<VerifiedAdminSession> {
  const session = await assertAdmin();
  if (session.admin.role !== "super_admin") {
    throw new Error("Forbidden: super_admin role required.");
  }
  return session;
}
