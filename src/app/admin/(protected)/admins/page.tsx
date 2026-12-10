import { requireSuperAdmin } from "@/lib/auth/admin";
import type { AdminInvitationRow, AdminUserRow } from "@/types/database";
import { AdminsManager } from "@/components/admin/admins-manager";

export default async function AdminUsersManagementPage() {
  const session = await requireSuperAdmin();

  const [{ data: admins, error: adminsErr }, { data: invitations, error: invErr }] =
    await Promise.all([
      session.supabase
        .from("admin_users")
        .select("*")
        .order("created_at", { ascending: true })
        .returns<AdminUserRow[]>(),
      session.supabase
        .from("admin_invitations")
        .select("*")
        .order("created_at", { ascending: false })
        .returns<AdminInvitationRow[]>(),
    ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black uppercase text-ink">
          Administrators
        </h1>
        <p className="mt-1 text-sm font-medium text-ink-muted">
          Manage super_admin and admin allowlist access (super_admin only).
        </p>
      </div>

      {(adminsErr || invErr) && (
        <div
          role="alert"
          className="rounded-2xl fest-border bg-pink/15 p-4 text-sm font-bold text-ink"
        >
          {adminsErr?.message || invErr?.message}
        </div>
      )}

      <AdminsManager
        currentUserId={session.userId}
        admins={admins ?? []}
        invitations={invitations ?? []}
      />
    </div>
  );
}
