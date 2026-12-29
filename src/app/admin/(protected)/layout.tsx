import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { signOutAction } from "@/app/admin/actions";
import { FestLogoMark } from "@/components/ui/fest-primitives";

async function AdminShell({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-void text-chrome">
      <header className="sticky top-0 z-40 border-b-[2.5px] border-chrome bg-smolder">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex items-center gap-3">
            <FestLogoMark size={34} />
            <div>
              <span className="font-display text-sm font-black uppercase text-chrome">
                ECSTACY CMS
              </span>
              <p className="text-[11px] font-bold text-ink-muted">
                {session.email}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-chrome bg-cyan px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-void"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Site</span>
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-chrome bg-pink px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-chrome hover:bg-violet"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {children}
      </main>
    </div>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-void text-sm font-bold text-chrome">
          Verifying administrator session...
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
