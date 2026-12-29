import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, FileText, Image as ImageIcon, LayoutDashboard, LogOut, ExternalLink, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { signOutAction } from "@/app/admin/actions";
import { FestLogoMark } from "@/components/ui/fest-primitives";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/pages", label: "Homepage", icon: FileText },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
];

async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-void text-chrome">
      <header className="sticky top-0 z-40 border-b-[2.5px] border-chrome bg-smolder">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <FestLogoMark size={36} />
            <div>
              <span className="font-display text-base font-black uppercase text-chrome">
                Festival CMS
              </span>
              <p className="text-[11px] font-bold text-ink-muted">
                {session.email} ({session.admin.role})
              </p>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="flex flex-wrap items-center gap-2">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-chrome bg-void px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-chrome transition-colors hover:bg-lime hover:text-void"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {session.admin.role === "super_admin" && (
              <Link
                href="/admin/admins"
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-chrome bg-void px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-chrome transition-colors hover:bg-lime hover:text-void"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admins</span>
              </Link>
            )}

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-chrome bg-cyan px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-void"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Public Site</span>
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
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
        <div className="flex min-h-screen items-center justify-center bg-paper text-sm font-bold text-ink">
          Verifying administrator session...
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
