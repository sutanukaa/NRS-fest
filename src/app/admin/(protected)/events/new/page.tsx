import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import type { MediaAssetRow } from "@/types/database";
import { EventForm } from "@/components/admin/event-form";

export default async function NewEventPage() {
  const { supabase } = await requireAdmin();

  const { data: mediaAssets } = await supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(24)
    .returns<MediaAssetRow[]>();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black uppercase text-ink">
            Create Event
          </h1>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Add a new academic or cultural event to Supabase.
          </p>
        </div>

        <Link
          href="/admin/events"
          className="rounded-xl border-2 border-ink bg-smolder px-4 py-2 text-xs font-extrabold uppercase text-ink"
        >
          â† Back to Events
        </Link>
      </div>

      <EventForm mediaAssets={mediaAssets ?? []} />
    </div>
  );
}
