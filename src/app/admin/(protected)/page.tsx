import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/admin";
import type {
  ArtistCarouselRow,
  EventRow,
  ScrapbookEntryRow,
} from "@/types/database";
import { SimpleAdminHub } from "@/components/admin/simple-admin-hub";

async function AdminDashboardContent() {
  const { supabase } = await requireAdmin();

  const [
    { data: events, error: eventsErr },
    { data: scrapbookEntries },
    { data: carouselSlides },
  ] = await Promise.all([
    supabase
      .from("events")
      .select("*")
      .order("updated_at", { ascending: false })
      .returns<EventRow[]>(),
    supabase
      .from("scrapbook_entries")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<ScrapbookEntryRow[]>(),
    supabase
      .from("artist_carousel")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false })
      .returns<ArtistCarouselRow[]>(),
  ]);

  return (
    <div className="space-y-6">
      {eventsErr && (
        <div
          role="alert"
          className="rounded-2xl fest-border bg-pink/15 p-4 text-sm font-bold text-chrome"
        >
          Database error: {eventsErr.message}
        </div>
      )}

      <SimpleAdminHub
        events={events ?? []}
        scrapbookEntries={scrapbookEntries ?? []}
        carouselSlides={carouselSlides ?? []}
      />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl fest-border bg-smolder p-8 text-center text-sm font-bold text-chrome">
          Loading admin workspace...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
