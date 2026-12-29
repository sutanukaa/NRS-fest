import Link from "next/link";
import { CalendarPlus, FileEdit, ImagePlus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import type { EventRow } from "@/types/database";

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin();

  const [
    { count: totalEvents, error: eventsCountErr },
    { count: publishedEvents },
    { count: draftEvents },
    { count: mediaCount },
    { count: sectionsCount },
    { data: recentEvents, error: recentErr },
  ] = await Promise.all([
    supabase.from("events").select("*", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase.from("media_assets").select("*", { count: "exact", head: true }),
    supabase.from("festival_content").select("*", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("id, title, slug, category, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5)
      .returns<Pick<EventRow, "id" | "title" | "slug" | "category" | "status" | "updated_at">[]>(),
  ]);

  const stats = [
    { label: "Total Events", value: totalEvents ?? 0, bg: "bg-smolder" },
    { label: "Published", value: publishedEvents ?? 0, bg: "bg-lime" },
    { label: "Drafts", value: draftEvents ?? 0, bg: "bg-cyan" },
    { label: "Media Assets", value: mediaCount ?? 0, bg: "bg-smolder" },
    { label: "CMS Sections", value: sectionsCount ?? 0, bg: "bg-orange/80" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase text-ink">
            Dashboard
          </h1>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Live counts from your Supabase database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/events/new"
            className="inline-flex items-center gap-2 rounded-xl fest-border bg-pink px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-white fest-shadow-sm"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>New Event</span>
          </Link>
          <Link
            href="/admin/media"
            className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>Upload Media</span>
          </Link>
          <Link
            href="/admin/pages"
            className="inline-flex items-center gap-2 rounded-xl fest-border bg-cyan px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm"
          >
            <FileEdit className="h-4 w-4" aria-hidden="true" />
            <span>Edit Homepage</span>
          </Link>
        </div>
      </div>

      {(eventsCountErr || recentErr) && (
        <div
          role="alert"
          className="rounded-2xl fest-border bg-pink/15 p-4 text-sm font-bold text-ink"
        >
          Database query error:{" "}
          {eventsCountErr?.message || recentErr?.message || "Ensure migrations have been applied."}
        </div>
      )}

      {/* Real Stats Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl fest-border p-5 fest-shadow-sm ${stat.bg}`}
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-3xl font-black text-ink">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Events */}
      <div className="rounded-2xl fest-border bg-smolder p-6 fest-shadow">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-black uppercase text-ink">
            Recent Events
          </h2>
          <Link
            href="/admin/events"
            className="text-xs font-extrabold uppercase text-pink hover:underline"
          >
            View All Events â†’
          </Link>
        </div>

        {!recentEvents || recentEvents.length === 0 ? (
          <p className="mt-4 text-sm font-medium text-ink-muted">
            No events in the database yet. Create your first event to get started.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-ink/15">
            {recentEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <Link
                    href={`/admin/events/${ev.id}`}
                    className="font-display text-sm font-bold text-ink hover:text-pink"
                  >
                    {ev.title}
                  </Link>
                  <p className="text-xs text-ink-muted">
                    /{ev.slug} â€¢ {ev.category}
                  </p>
                </div>
                <span
                  className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-black uppercase ${
                    ev.status === "published" ? "bg-lime text-void" : "bg-paper text-ink-muted"
                  }`}
                >
                  {ev.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
