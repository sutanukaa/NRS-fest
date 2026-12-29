import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import type { EventRow, MediaAssetRow } from "@/types/database";
import { EventForm } from "@/components/admin/event-form";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: event }, { data: mediaAssets }] = await Promise.all([
    supabase.from("events").select("*").eq("id", id).maybeSingle<EventRow>(),
    supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(24)
      .returns<MediaAssetRow[]>(),
  ]);

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase text-ink">
            Edit Event
          </h1>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Updating <span className="font-bold text-ink">{event.title}</span>
          </p>
        </div>

        <Link
          href="/admin/events"
          className="rounded-xl border-2 border-chrome bg-smolder px-4 py-2 text-xs font-extrabold uppercase text-chrome"
        >
          ← Back to Events
        </Link>
      </div>

      <EventForm event={event} mediaAssets={mediaAssets ?? []} />
    </div>
  );
}
