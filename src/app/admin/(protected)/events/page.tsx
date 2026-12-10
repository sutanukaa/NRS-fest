import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import type { EventRow } from "@/types/database";
import { EventsTable } from "@/components/admin/events-table";

export default async function AdminEventsPage() {
  const { supabase } = await requireAdmin();

  const { data: events, error } = await supabase
    .from("events")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<EventRow[]>();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase text-ink">
            Events
          </h1>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Create, edit, publish, or remove festival events.
          </p>
        </div>

        <Link
          href="/admin/events/new"
          className="inline-flex items-center gap-2 rounded-xl fest-border bg-pink px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-white fest-shadow-sm"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          <span>New Event</span>
        </Link>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl fest-border bg-pink/15 p-5 text-sm font-bold text-ink"
        >
          Failed to load events: {error.message}
        </div>
      ) : (
        <EventsTable initialEvents={events ?? []} />
      )}
    </div>
  );
}
