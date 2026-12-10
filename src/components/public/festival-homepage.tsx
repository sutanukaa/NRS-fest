"use client";

import { useState } from "react";
import type { FestivalSiteData, WingId } from "@/types/festival";
import type { DataSourceStatus } from "@/lib/public/festival-data";
import { StickyNavbar } from "@/components/public/sticky-navbar";
import { HeroSection } from "@/components/public/hero-section";
import { MarqueeStrip } from "@/components/public/marquee-strip";
import { IntroSection } from "@/components/public/intro-section";
import { WingsSection } from "@/components/public/wings-section";
import { LineupSection } from "@/components/public/lineup-section";
import { ScrapbookSection } from "@/components/public/scrapbook-section";
import { BoxOfficeSection } from "@/components/public/box-office-section";
import { ContactFooter } from "@/components/public/contact-footer";

interface FestivalHomepageProps {
  data: FestivalSiteData;
  eventsStatus?: DataSourceStatus;
}

export function FestivalHomepage({ data, eventsStatus = "live" }: FestivalHomepageProps) {
  const [lineupFilter, setLineupFilter] = useState<"all" | WingId>("all");

  return (
    <div className="min-h-screen flex flex-col">
      <StickyNavbar
        brandName={data.brand.name}
        editionBadge={data.brand.editionBadge}
        subtitle={data.brand.subtitle}
        navigation={data.navigation}
        boxOfficeCta={data.boxOfficeCta}
      />

      <main className="flex-1">
        <HeroSection hero={data.hero} />

        <MarqueeStrip items={data.marquee} />

        <IntroSection intro={data.intro} />

        <WingsSection
          pillLabel={data.wingsSection.pillLabel}
          headlineStart={data.wingsSection.headlineStart}
          headlineAccent={data.wingsSection.headlineAccent}
          wings={data.wingsSection.wings}
          onSelectWing={(wing) => setLineupFilter(wing)}
        />

        <LineupSection
          pillLabel={data.lineupSection.pillLabel}
          headline={data.lineupSection.headline}
          events={data.lineupSection.events}
          eventsStatus={eventsStatus}
          activeFilter={lineupFilter}
          onFilterChange={setLineupFilter}
        />

        <ScrapbookSection
          pillLabel={data.scrapbookSection.pillLabel}
          headline={data.scrapbookSection.headline}
          description={data.scrapbookSection.description}
          editions={data.scrapbookSection.editions}
          entries={data.scrapbookSection.entries}
        />

        <BoxOfficeSection
          pillLabel={data.boxOfficeSection.pillLabel}
          headline={data.boxOfficeSection.headline}
          subtitle={data.boxOfficeSection.subtitle}
          salesEnabled={data.boxOfficeSection.salesEnabled}
          salesNotice={data.boxOfficeSection.salesNotice}
          tiers={data.boxOfficeSection.tiers}
          competitions={data.boxOfficeSection.competitions}
          defaultCollegePlaceholder={data.boxOfficeSection.defaultCollegePlaceholder}
        />

        <ContactFooter
          brand={data.brand}
          contactSection={data.contactSection}
          footer={data.footer}
        />
      </main>
    </div>
  );
}
