"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Shield, Trash2, UserPlus } from "lucide-react";
import type { AdminInvitationRow, AdminRole, AdminUserRow } from "@/types/database";
import {
  inviteAdminAction,
  removeAdminAction,
  revokeInvitationAction,
  updateAdminRoleAction,
} from "@/app/admin/actions";

interface AdminsManagerProps {
  currentUserId: string;
  admins: AdminUserRow[];
  invitations: AdminInvitationRow[];
}

export function AdminsManager({
  currentUserId,
  admins,
  invitations,
}: AdminsManagerProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleInvite = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await inviteAdminAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Failed to invite administrator.");
        return;
      }
      setEmail("");
      setSuccessMsg("Administrator invitation saved. They will be linked on verified Google sign-in.");
      router.refresh();
    });
  };

  const handleRoleChange = (targetId: string, nextRole: AdminRole) => {
    setError(null);
    setSuccessMsg(null);
    startTransition(async () => {
      const res = await updateAdminRoleAction(targetId, nextRole);
      if (!res.ok) {
        setError(res.error ?? "Failed to update role.");
        return;
      }
      router.refresh();
    });
  };

  const handleRemoveAdmin = (admin: AdminUserRow) => {
    if (!window.confirm(`Remove administrator access for ${admin.email}?`)) return;
    setError(null);
    startTransition(async () => {
      const res = await removeAdminAction(admin.id);
      if (!res.ok) {
        setError(res.error ?? "Failed to remove administrator.");
        return;
      }
      router.refresh();
    });
  };

  const handleRevokeInvite = (inv: AdminInvitationRow) => {
    if (!window.confirm(`Revoke invitation for ${inv.email}?`)) return;
    setError(null);
    startTransition(async () => {
      const res = await revokeInvitationAction(inv.id);
      if (!res.ok) {
        setError(res.error ?? "Failed to revoke invitation.");
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      {/* Invite New Admin / Editor Form */}
      <form
        onSubmit={handleInvite}
        className="flex flex-wrap items-end gap-4 rounded-2xl fest-border bg-smolder p-5 fest-shadow"
      >
        <div className="min-w-[240px] flex-1">
          <label htmlFor="inv-email" className="block text-xs font-extrabold uppercase text-ink">
            Google Email Address *
          </label>
          <input
            id="inv-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="organiser@gmail.com"
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2 text-sm font-medium text-ink"
          />
        </div>

        <div className="w-44">
          <label htmlFor="inv-role" className="block text-xs font-extrabold uppercase text-ink">
            Role
          </label>
          <select
            id="inv-role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as AdminRole)}
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3 py-2 text-sm font-bold text-ink"
          >
            <option value="admin">admin</option>
            <option value="super_admin">super_admin</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm disabled:opacity-70"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Add Allowlist Entry</span>
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="rounded-xl fest-border bg-pink/15 px-4 py-2.5 text-xs font-bold text-ink"
        >
          {error}
        </p>
      )}

      {successMsg && (
        <p
          role="status"
          className="rounded-xl fest-border bg-lime/60 px-4 py-2.5 text-xs font-bold text-void"
        >
          {successMsg}
        </p>
      )}

      {/* Active Administrators */}
      <div className="rounded-2xl fest-border bg-smolder p-6 fest-shadow">
        <h2 className="flex items-center gap-2 font-display text-lg font-black uppercase text-ink">
          <Shield className="h-5 w-5 text-pink" aria-hidden="true" />
          <span>Active Administrators ({admins.length})</span>
        </h2>

        <div className="mt-4 divide-y divide-ink/15">
          {admins.map((admin) => {
            const isSelf = admin.id === currentUserId;
            return (
              <div
                key={admin.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-display text-sm font-bold text-ink">
                    {admin.email}{" "}
                    {isSelf && (
                      <span className="ml-1.5 rounded-full bg-cyan px-2 py-0.5 text-[10px] font-black uppercase text-void">
                        You
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted">
                    auth.users UUID: {admin.id}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Role for ${admin.email}`}
                    disabled={isPending || isSelf}
                    value={admin.role}
                    onChange={(e) =>
                      handleRoleChange(admin.id, e.target.value as AdminRole)
                    }
                    className="rounded-lg border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink disabled:opacity-60"
                  >
                    <option value="admin">admin</option>
                    <option value="super_admin">super_admin</option>
                  </select>

                  {!isSelf && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleRemoveAdmin(admin)}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-smolder px-2.5 py-1 text-xs font-bold text-pink hover:bg-pink hover:text-white disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending / Claimed Invitations */}
      <div className="rounded-2xl fest-border bg-smolder p-6 fest-shadow">
        <h2 className="font-display text-lg font-black uppercase text-ink">
          Allowlist Invitations ({invitations.length})
        </h2>
        <p className="mt-1 text-xs font-medium text-ink-muted">
          Unclaimed entries automatically link when the user signs in with their matching verified Google account.
        </p>

        <div className="mt-4 divide-y divide-ink/15">
          {invitations.map((inv) => (
            <div
              key={inv.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="font-display text-sm font-bold text-ink">{inv.email}</p>
                <p className="text-xs text-ink-muted">
                  Role: <strong>{inv.role}</strong> â€¢{" "}
                  {inv.claimed_at ? "Linked to auth.users" : "Pending first Google sign-in"}
                </p>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleRevokeInvite(inv)}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink hover:bg-pink hover:text-white disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
