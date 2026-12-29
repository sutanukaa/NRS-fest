import { requireAdmin } from "@/lib/auth/admin";
import type { MediaAssetRow, ScrapbookEntryRow } from "@/types/database";
import { MediaManager } from "@/components/admin/media-manager";

export default async function AdminMediaPage() {
  const { supabase } = await requireAdmin();

  const [
    { data: assets, error: assetsError },
    { data: scrapbookEntries },
  ] = await Promise.all([
    supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<MediaAssetRow[]>(),
    supabase
      .from("scrapbook_entries")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<ScrapbookEntryRow[]>(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black uppercase text-chrome">
          Upload & Media Studio
        </h1>
        <p className="mt-1 text-sm font-medium text-ink-muted">
          Choose <strong>Upload to Scrapbook</strong> or <strong>Create Event</strong> — published items appear on the public website right away.
        </p>
      </div>

      {assetsError ? (
        <div
          role="alert"
          className="rounded-2xl fest-border bg-pink/15 p-5 text-sm font-bold text-chrome"
        >
          Failed to load media_assets: {assetsError.message}
        </div>
      ) : (
        <MediaManager
          assets={assets ?? []}
          scrapbookEntries={scrapbookEntries ?? []}
        />
      )}
    </div>
  );
}
