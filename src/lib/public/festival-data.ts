import { cacheLife, cacheTag } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { FESTIVAL_MOCK_DATA } from "@/data/festival-mock";
import type {
  ArtistCarouselRow,
  EventRow,
  FestivalContentRow,
  ScrapbookEntryRow,
} from "@/types/database";
import type { FestivalEvent, FestivalSiteData, ScrapbookEntry } from "@/types/festival";

export type DataSourceStatus = "live" | "empty" | "error";

export interface PublicFestivalResult {
  data: FestivalSiteData;
  eventsStatus: DataSourceStatus;
  contentStatus: DataSourceStatus;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function mergeSection<T extends object>(fallback: T, stored: unknown): T {
  if (!isPlainObject(stored)) return fallback;
  return { ...fallback, ...stored } as T;
}

function formatEventDate(iso: string | null): string {
  if (!iso) return "Schedule TBA";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Schedule TBA";
  return d.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapEventCategory(cat: EventRow["category"]): {
  wing: FestivalEvent["wing"];
  wingLabel: string;
} {
  if (cat === "off_stage" || cat === "academic") {
    return { wing: "off_stage", wingLabel: "OFF STAGE" };
  }
  if (cat === "shows") {
    return { wing: "shows", wingLabel: "SHOWS" };
  }
  return { wing: "on_stage", wingLabel: "ON STAGE" };
}

function mapEventRowToPublic(row: EventRow, index: number): FestivalEvent {
  const { wing, wingLabel } = mapEventCategory(row.category);
  const themes: FestivalEvent["artworkTheme"][] = ["pink", "cyan", "lime", "orange", "violet"];
  const ctas: FestivalEvent["ctaColor"][] = ["pink", "cyan", "lime", "orange"];

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    wing,
    wingLabel,
    dateTime: formatEventDate(row.event_date),
    venue: row.venue || "Venue TBA",
    shortDescription:
      row.description.length > 140
        ? `${row.description.slice(0, 137)}...`
        : row.description || "Details coming soon.",
    fullDescription: row.description || "Full event details will be announced soon.",
    teamSize: wingLabel,
    rules: [],
    ctaColor: ctas[index % ctas.length],
    iconName: wing === "off_stage" ? "brain" : wing === "shows" ? "star" : "music",
    artworkTheme: themes[index % themes.length],
    posterUrl: row.poster_url,
    registrationUrl: row.registration_url,
    status: "published",
  };
}

/**
 * Cached server-side public data loader for the festival homepage.
 * - Fetches only published events (enforced by query + RLS).
 * - Fetches public festival_content sections.
 * - Distinguishes between an empty database and a failed request.
 */
export async function getPublicFestivalData(): Promise<PublicFestivalResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public");

  try {
    const supabase = createSupabasePublicClient();

    const [
      { data: dbEvents, error: eventsError },
      { data: dbContent, error: contentError },
      { data: dbScrapbook, error: scrapbookError },
      { data: dbCarousel, error: carouselError },
    ] = await Promise.all([
      supabase
        .from("events")
        .select("*")
        .eq("status", "published")
        .order("event_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false })
        .returns<EventRow[]>(),
      supabase
        .from("festival_content")
        .select("id, section_key, content, updated_at")
        .returns<FestivalContentRow[]>(),
      supabase
        .from("scrapbook_entries")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .returns<ScrapbookEntryRow[]>(),
      supabase
        .from("artist_carousel")
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true })
        .returns<ArtistCarouselRow[]>(),
    ]);

    const contentMap = new Map<string, Record<string, unknown>>();
    if (!contentError && dbContent) {
      for (const row of dbContent) {
        if (isPlainObject(row.content)) {
          contentMap.set(row.section_key, row.content);
        }
      }
    }

    const brandRaw = contentMap.get("brand");
    const brand = mergeSection(FESTIVAL_MOCK_DATA.brand, brandRaw?.brand ?? brandRaw);
    const navigation = Array.isArray(brandRaw?.navigation)
      ? (brandRaw.navigation as FestivalSiteData["navigation"])
      : FESTIVAL_MOCK_DATA.navigation;
    const marquee = Array.isArray(brandRaw?.marquee)
      ? (brandRaw.marquee as FestivalSiteData["marquee"])
      : FESTIVAL_MOCK_DATA.marquee;
    const footer = mergeSection(FESTIVAL_MOCK_DATA.footer, brandRaw?.footer);
    const boxOfficeCta = mergeSection(
      FESTIVAL_MOCK_DATA.boxOfficeCta,
      brandRaw?.boxOfficeCta
    );

    const heroBase = mergeSection(FESTIVAL_MOCK_DATA.hero, contentMap.get("hero"));
    const hero =
      !carouselError && dbCarousel && dbCarousel.length > 0
        ? {
            ...heroBase,
            artistSlides: dbCarousel.map((row) => ({
              id: row.id,
              name: row.name,
              role: row.role,
              dayLabel: row.day_label,
              posterUrl: row.poster_url,
            })),
          }
        : heroBase;
    const intro = mergeSection(FESTIVAL_MOCK_DATA.intro, contentMap.get("intro"));
    const wingsSection = mergeSection(
      FESTIVAL_MOCK_DATA.wingsSection,
      contentMap.get("wings")
    );
    const scrapbookBase = mergeSection(
      FESTIVAL_MOCK_DATA.scrapbookSection,
      contentMap.get("scrapbook")
    );

    const tapeColors: ScrapbookEntry["tapeColor"][] = ["cyan", "pink", "lime", "orange"];
    const artworkThemes: ScrapbookEntry["artworkTheme"][] = ["cyan", "ink", "orange", "pink", "lime"];

    const filteredDbScrapbook =
      !scrapbookError && dbScrapbook
        ? dbScrapbook.filter(
            (row) => row.category !== "ACADEMIA" && row.year_group === "2026"
          )
        : [];

    const scrapbookSection =
      filteredDbScrapbook.length > 0
        ? {
            ...scrapbookBase,
            editions: ["CULTURAL"],
            entries: filteredDbScrapbook.map((row, idx): ScrapbookEntry => ({
              id: row.id,
              edition: "CULTURAL",
              yearGroup: "2026",
              tag: "ECSTASY 2K26",
              title: row.title,
              caption: row.caption,
              imageUrl: row.image_url,
              tapeColor: tapeColors[idx % tapeColors.length],
              artworkTheme: artworkThemes[idx % artworkThemes.length],
            })),
          }
        : scrapbookBase;
    const boxOfficeSection = mergeSection(
      FESTIVAL_MOCK_DATA.boxOfficeSection,
      contentMap.get("box_office")
    );
    const contactSection = mergeSection(
      FESTIVAL_MOCK_DATA.contactSection,
      contentMap.get("contact")
    );
    const lineupMeta = mergeSection(
      {
        pillLabel: FESTIVAL_MOCK_DATA.lineupSection.pillLabel,
        headline: FESTIVAL_MOCK_DATA.lineupSection.headline,
      },
      contentMap.get("lineup")
    );

    let eventsStatus: DataSourceStatus = "live";
    let events: FestivalEvent[] = [];

    if (eventsError) {
      eventsStatus = "error";
      events = FESTIVAL_MOCK_DATA.lineupSection.events;
    } else if (!dbEvents || dbEvents.length === 0) {
      // Never silently replace a successful empty DB result with mock events
      eventsStatus = "empty";
      events = [];
    } else {
      eventsStatus = "live";
      events = dbEvents.map(mapEventRowToPublic);
    }

    const contentStatus: DataSourceStatus = contentError
      ? "error"
      : contentMap.size > 0
      ? "live"
      : "empty";

    return {
      data: {
        brand,
        navigation,
        boxOfficeCta,
        hero,
        marquee,
        intro,
        wingsSection,
        lineupSection: {
          pillLabel: lineupMeta.pillLabel,
          headline: lineupMeta.headline,
          events,
        },
        scrapbookSection,
        boxOfficeSection,
        contactSection,
        footer,
      },
      eventsStatus,
      contentStatus,
    };
  } catch {
    return {
      data: FESTIVAL_MOCK_DATA,
      eventsStatus: "error",
      contentStatus: "error",
    };
  }
}
