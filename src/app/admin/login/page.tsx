import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth/admin";
import { GoogleLoginButton } from "@/components/admin/google-login-button";
import { FestLogoMark } from "@/components/ui/fest-primitives";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  await connection();
  const sessionResult = await getAdminSession();
  if (sessionResult.status === "authorized") {
    redirect("/admin");
  }
  if (sessionResult.status === "denied") {
    redirect("/admin/denied");
  }

  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/") ? params.next : "/admin";

  return (
    <div className="w-full max-w-md rounded-[24px] fest-border bg-smolder p-7 text-chrome fest-shadow-lg">
      <div className="flex items-center gap-3">
        <FestLogoMark size={42} />
        <div>
          <h1 className="font-display text-xl font-black uppercase text-ink">
            Festival CMS
          </h1>
          <p className="text-xs font-bold text-ink-muted">
            Authorised Organiser Access
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl fest-border bg-paper p-4 text-xs font-medium leading-relaxed text-ink-soft">
        <p className="flex items-center gap-1.5 font-extrabold text-ink">
          <ShieldCheck className="h-4 w-4 text-pink" aria-hidden="true" />
          <span>Allowlist-Protected Login</span>
        </p>
        <p className="mt-1">
          Sign in with Google. Only verified email addresses registered in the
          server-side <code className="font-mono">admin_users</code> table can
          access the dashboard.
        </p>
      </div>

      {params.error && (
        <p
          role="alert"
          className="mt-4 rounded-xl fest-border bg-pink/15 px-3.5 py-2.5 text-xs font-bold text-ink"
        >
          Authentication failed ({params.error}). Please try again.
        </p>
      )}

      <div className="mt-6">
        <GoogleLoginButton nextPath={nextPath} />
      </div>

      <div className="mt-6 border-t border-ink/15 pt-4 text-center">
        <Link
          href="/"
          className="text-xs font-bold text-ink-muted underline hover:text-pink"
        >
          Back to Public Festival Website
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-dots-paper p-4">
      <Suspense
        fallback={
          <div className="rounded-2xl fest-border bg-smolder p-6 text-sm font-bold text-ink">
            Loading login...
          </div>
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
