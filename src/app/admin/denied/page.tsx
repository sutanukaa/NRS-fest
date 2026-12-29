import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ShieldAlert } from "lucide-react";
import { getAdminSession } from "@/lib/auth/admin";
import { signOutAction } from "@/app/admin/actions";

async function DeniedContent() {
  await connection();
  const result = await getAdminSession();
  if (result.status === "unauthenticated") {
    redirect("/admin/login");
  }
  if (result.status === "authorized") {
    redirect("/admin");
  }

  return (
    <div className="w-full max-w-md rounded-[24px] fest-border bg-smolder p-7 text-chrome fest-shadow-lg">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl fest-border bg-pink text-chrome">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>

      <h1 className="mt-4 font-display text-2xl font-black uppercase text-chrome">
        Access Denied
      </h1>

      <p className="mt-2 text-sm font-medium leading-relaxed text-ink-soft">
        Your Google account{" "}
        {result.email ? (
          <strong className="font-bold text-chrome">({result.email})</strong>
        ) : null}{" "}
        is signed in, but is not on the authorised administrator allowlist.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded-xl fest-border bg-pink px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-chrome fest-shadow-sm"
          >
            Sign Out
          </button>
        </form>

        <Link
          href="/"
          className="rounded-xl fest-border bg-void px-4 py-2.5 text-xs font-extrabold uppercase text-chrome"
        >
          Public Site
        </Link>
      </div>
    </div>
  );
}

export default function AdminDeniedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-dots-paper p-4">
      <Suspense
        fallback={
          <div className="rounded-2xl fest-border bg-smolder p-6 text-sm font-bold text-ink">
            Checking account status...
          </div>
        }
      >
        <DeniedContent />
      </Suspense>
    </main>
  );
}
