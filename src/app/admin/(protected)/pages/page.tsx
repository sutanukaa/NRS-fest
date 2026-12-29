import { requireAdmin } from "@/lib/auth/admin";
import { FESTIVAL_MOCK_DATA } from "@/data/festival-mock";
import type { FestivalContentRow } from "@/types/database";
import { PagesEditor, type SectionItem } from "@/components/admin/pages-editor";

export default async function AdminPagesEditorPage() {
  const { supabase } = await requireAdmin();

  const { data: rows, error } = await supabase
    .from("festival_content")
    .select("*")
    .returns<FestivalContentRow[]>();

  const rowMap = new Map((rows ?? []).map((r) => [r.section_key, r]));

  const sections: SectionItem[] = [
    {
      key: "brand",
      label: "Brand, Nav, Marquee & Footer",
      description: "Festival wordmark, edition badge, navigation links, ticker items, and footer.",
      initialContent:
        rowMap.get("brand")?.content ??
        ({
          brand: FESTIVAL_MOCK_DATA.brand,
          navigation: FESTIVAL_MOCK_DATA.navigation,
          boxOfficeCta: FESTIVAL_MOCK_DATA.boxOfficeCta,
          marquee: FESTIVAL_MOCK_DATA.marquee,
          footer: FESTIVAL_MOCK_DATA.footer,
        } as Record<string, unknown>),
      updatedAt: rowMap.get("brand")?.updated_at,
    },
    {
      key: "hero",
      label: "Hero Section",
      description: "Dates/venue badges, headline lines, presenter, intro, and CTAs.",
      initialContent:
        rowMap.get("hero")?.content ??
        (FESTIVAL_MOCK_DATA.hero as unknown as Record<string, unknown>),
      updatedAt: rowMap.get("hero")?.updated_at,
    },
    {
      key: "intro",
      label: "Festival Introduction & Stats",
      description: "Overview headline, brand highlight, count-up stats, and three feature cards.",
      initialContent:
        rowMap.get("intro")?.content ??
        ({
          ...FESTIVAL_MOCK_DATA.intro,
          stats: FESTIVAL_MOCK_DATA.intro.stats ?? [
            { value: 4, label: "Fest Days (Demo)", bgClass: "bg-lime" },
            { value: 18, suffix: "+", label: "Events (Demo)", bgClass: "bg-smolder" },
            { value: 5000, suffix: "+", label: "Crowd (Demo)", bgClass: "bg-cyan" },
          ],
        } as unknown as Record<string, unknown>),
      updatedAt: rowMap.get("intro")?.updated_at,
    },
    {
      key: "wings",
      label: "Festival Wings",
      description: "Academic & Cultural track titles, highlights, and CTAs.",
      initialContent:
        rowMap.get("wings")?.content ??
        (FESTIVAL_MOCK_DATA.wingsSection as unknown as Record<string, unknown>),
      updatedAt: rowMap.get("wings")?.updated_at,
    },
    {
      key: "lineup",
      label: "Event Lineup Header",
      description: "Lineup section pill label and heading (events come from the Events tab).",
      initialContent:
        rowMap.get("lineup")?.content ??
        ({
          pillLabel: FESTIVAL_MOCK_DATA.lineupSection.pillLabel,
          headline: FESTIVAL_MOCK_DATA.lineupSection.headline,
        } as Record<string, unknown>),
      updatedAt: rowMap.get("lineup")?.updated_at,
    },
    {
      key: "scrapbook",
      label: "Scrapbook Vault",
      description: "Edition filters, gallery entries, captions, and optional imageUrl from Media.",
      initialContent:
        rowMap.get("scrapbook")?.content ??
        (FESTIVAL_MOCK_DATA.scrapbookSection as unknown as Record<string, unknown>),
      updatedAt: rowMap.get("scrapbook")?.updated_at,
    },
    {
      key: "box_office",
      label: "Box Office & Passes",
      description: "Pass tiers, pricing labels, and registration notice.",
      initialContent:
        rowMap.get("box_office")?.content ??
        (FESTIVAL_MOCK_DATA.boxOfficeSection as unknown as Record<string, unknown>),
      updatedAt: rowMap.get("box_office")?.updated_at,
    },
    {
      key: "contact",
      label: "Contact & Footer",
      description: "Organiser contacts, venue address, and Zine Wall topics.",
      initialContent:
        rowMap.get("contact")?.content ??
        (FESTIVAL_MOCK_DATA.contactSection as unknown as Record<string, unknown>),
      updatedAt: rowMap.get("contact")?.updated_at,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black uppercase text-ink">
          Homepage Content
        </h1>
        <p className="mt-1 text-sm font-medium text-ink-muted">
          Manage homepage sections stored in the <code className="font-mono">festival_content</code> table.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl fest-border bg-pink/15 p-5 text-sm font-bold text-ink"
        >
          Failed to load festival_content: {error.message}
        </div>
      ) : (
        <PagesEditor sections={sections} />
      )}
    </div>
  );
}
