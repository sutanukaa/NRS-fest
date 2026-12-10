import { requireAdmin } from "@/lib/auth/admin";
import type { MediaAssetRow } from "@/types/database";
import { MediaManager } from "@/components/admin/media-manager";

export default async function AdminMediaPage() {
  const { supabase } = await requireAdmin();

  const { data: assets, error } = await supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<MediaAssetRow[]>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black uppercase text-ink">
          Media Library
        </h1>
        <p className="mt-1 text-sm font-medium text-ink-muted">
          Upload and manage images in the <code className="font-mono">festival-media</code> bucket.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl fest-border bg-pink/15 p-5 text-sm font-bold text-ink"
        >
          Failed to load media_assets: {error.message}
        </div>
      ) : (
        <MediaManager assets={assets ?? []} />
      )}
    </div>
  );
}
