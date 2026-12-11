import type { FestivalSiteData } from "@/types/festival";

/**
 * Typed mock dataset structured for future CMS integration.
 * Updated with NRSMCH ECSTACY & Mediquerium structure and placeholder details where pending.
 */
export const FESTIVAL_MOCK_DATA: FestivalSiteData = {
  brand: {
    name: "ECSTACY",
    editionBadge: "'26",
    subtitle: "NRSMCH Kolkata • Est. 1873",
    demoNotice: "ECSTACY '26 — NRSMCH KOLKATA",
  },
  navigation: [
    { id: "spirit", label: "NRS Spirit", href: "#campus-spirit" },
    { id: "wings", label: "2 Wings", href: "#festival-wings" },
    { id: "lineup", label: "Event Lineup", href: "#event-lineup" },
    { id: "scrapbook", label: "Scrapbook Vault", href: "#scrapbook-vault" },
    { id: "contact", label: "Zine Wall", href: "#contact-wall" },
  ],
  boxOfficeCta: {
    label: "BOX OFFICE",
    href: "#box-office",
  },
  hero: {
    dateLocationBadge: "JAN 7–11, 2027 • NRSMCH KOLKATA",
    secondaryBadge: "",
    countdownTargetIso: "2027-01-07T00:00:00+05:30",
    countdownLabel: "COUNTDOWN TO JAN 7",
    headlineLines: ["SCALPELS,", "SYNTHS", "& SOUL!"],
    presenterLine: "~ NRSMC Festival Committee Presents ~",
    description:
      "Five high-energy days where wards and lecture halls give way to an electric art-and-science carnival. Uniting MEDIQUERIUM (our academic & clinical wing across 4 cohorts) with ECSTACY (our cultural extravaganza) across every batch at NRSMCH.",
    primaryCta: {
      label: "VIEW FEST PASSES",
      href: "#box-office",
    },
    secondaryCta: {
      label: "OPEN SCRAPBOOK",
      href: "#scrapbook-vault",
    },
    artworkSticker: "100% Pure Medico Madness!",
    artworkMeta: "NRSMCH ACADEMIC BUILDING",
    artworkHeadline: "5 DAYS • ONE CAMPUS",
    artworkActionLabel: "LINEUP",
    artworkFloatingStat: "1,000+ MEDICOS & GUESTS",
  },
  marquee: [
    { id: "m1", text: "NRSMC FESTIVAL COMMITTEE", accent: "white" },
    { id: "m2", text: "MEDIQUERIUM ACADEMIC FEST", accent: "cyan" },
    { id: "m3", text: "ECSTACY CULTURAL FEST", accent: "lime" },
    { id: "m4", text: "JANUARY 7–11 • ACADEMIC BUILDING, NRSMCH", accent: "pink" },
    { id: "m5", text: "FIVE DAYS OF SCIENCE, MUSIC & CAMPUS SPIRIT", accent: "orange" },
  ],
  intro: {
    pillLabel: "From Ward 1 to Main Stage!",
    headlineLines: ["ONE CAMPUS.", "EVERY", "BATCH."],
    highlightedBrand: "ECSTACY",
    description:
      "Built around NRSMCH's legendary camaraderie, this five-day celebration brings 1st-year freshers, senior batches, interns, and residents together on one campus.",
    stats: [
      { value: 5, label: "Fest Days", bgClass: "bg-lime" },
      { value: 2, label: "Festival Wings", bgClass: "bg-white" },
      { value: 1000, suffix: "+", label: "Expected Crowd", bgClass: "bg-cyan" },
    ],
    cards: [
      {
        id: "c1",
        eyebrow: "No Hierarchy, Pure Vibe",
        title: "All-Batch Brotherhood",
        description:
          "Freshers team up with seniors for academic challenges by day, while interns and residents trade scrubs for guitars on the main arena stage by night.",
        bgColor: "white",
        iconName: "stethoscope",
      },
      {
        id: "c3",
        eyebrow: "Brainwaves + Basslines",
        title: "Science Meets Rebellion",
        description:
          "Where else do you compete across Mediquerium cohorts in the morning and cheer for live bands and stage showcases under the lights at night?",
        bgColor: "orange",
        iconName: "sparkles",
      },
    ],
  },
  wingsSection: {
    pillLabel: "TWO WORLDS COLLIDING",
    headlineStart: "THE DUAL HEARTBEAT OF ",
    headlineAccent: "NRSMCH",
    wings: [
      {
        id: "academic",
        badgeLabel: "THE ACADEMIC WING",
        scriptNote: "4 Cohorts!",
        title: "MEDIQUERIUM",
        description:
          "The official academic & clinical wing of NRSMCH, structured across four competitive cohorts—Alpha, Beta, Gamma, and Delta.",
        highlights: [
          "Cohort Alpha (Details TBA)",
          "Cohort Beta (Details TBA)",
          "Cohort Gamma & Cohort Delta (Details TBA)",
        ],
        ctaLabel: "EXPLORE MEDIQUERIUM",
        theme: "cyan",
      },
      {
        id: "cultural",
        badgeLabel: "THE CULTURAL FEST",
        scriptNote: "Unfiltered Chaos!",
        title: "ECSTACY",
        description:
          "NRSMCH's flagship cultural extravaganza—five nights of music, stage showcases, fashion, dance, and campus energy. Major event list coming soon.",
        highlights: [
          "Major Cultural Event List — Coming Soon",
          "Live Stage & Pro-Nite Showcases — TBA",
          "Inter-College Competitions — TBA",
        ],
        ctaLabel: "EXPLORE ECSTACY",
        theme: "pink",
      },
    ],
  },
  lineupSection: {
    pillLabel: "TAP ANY POSTER FOR DETAILS",
    headline: "EVENT LINEUP",
    events: [],
  },
  scrapbookSection: {
    pillLabel: "Straight Outta The Archive!",
    headline: "THE SCRAPBOOK VAULT",
    description:
      "Photos and videos from campus editions—organised across Academia (Mediquerium) and Cultural (Ecstacy). Media will be updated soon.",
    editions: ["ALL MEMORIES", "ACADEMIA", "CULTURAL"],
    entries: [
      {
        id: "sb-1",
        edition: "ACADEMIA",
        tag: "ACADEMIA",
        title: "Mediquerium Moments (Placeholder)",
        caption: "Photos and video highlights from academic cohorts, quizzes, and workshops will be added here.",
        tapeColor: "cyan",
        artworkTheme: "cyan",
      },
      {
        id: "sb-2",
        edition: "CULTURAL",
        tag: "CULTURAL",
        title: "Ecstacy Stage Reel (Placeholder)",
        caption: "Aftermovie and stage performance clips from Ecstacy cultural nights will be added here.",
        tapeColor: "pink",
        badgeText: "VIDEO",
        isVideo: true,
        artworkTheme: "ink",
      },
      {
        id: "sb-3",
        edition: "CULTURAL",
        tag: "CULTURAL",
        title: "Backstage & Campus Frames (Placeholder)",
        caption: "Candid backstage memories, rehearsals, and crowd shots will be uploaded here.",
        tapeColor: "lime",
        artworkTheme: "orange",
      },
    ],
  },
  boxOfficeSection: {
    pillLabel: "PASSES & TREASURERS DESK",
    headline: "FESTIVAL BOX OFFICE",
    subtitle:
      "Choose from the Total Fest Pass or the 3 Mediquerium pass tiers below. Contact our festival treasurers directly to collect your pass.",
    salesEnabled: false,
    salesNotice: "Direct Issuance via Treasurers — Contact details listed below.",
    tiers: [
      {
        id: "total-pass",
        badge: "ALL-ACCESS",
        badgeColor: "pink",
        cardBg: "lime",
        priceLabel: "TBA",
        title: "Total Fest Pass",
        description: "Complete access covering both Mediquerium (Academic) and Ecstacy (Cultural) across all 5 days.",
        perks: "Full 5-Day Access (Details TBA)",
      },
      {
        id: "mediquerium-tier-1",
        badge: "MEDIQUERIUM 1",
        badgeColor: "cyan",
        cardBg: "white",
        priceLabel: "TBA",
        title: "Mediquerium Pass — Type 1",
        description: "Mediquerium academic pass tier 1. Final inclusions and pricing will be updated soon.",
        perks: "Inclusions TBA",
      },
      {
        id: "mediquerium-tier-2",
        badge: "MEDIQUERIUM 2",
        badgeColor: "orange",
        cardBg: "lime",
        priceLabel: "TBA",
        title: "Mediquerium Pass — Type 2",
        description: "Mediquerium academic pass tier 2. Final inclusions and pricing will be updated soon.",
        perks: "Inclusions TBA",
      },
      {
        id: "mediquerium-tier-3",
        badge: "MEDIQUERIUM 3",
        badgeColor: "violet",
        cardBg: "white",
        priceLabel: "TBA",
        title: "Mediquerium Pass — Type 3",
        description: "Mediquerium academic pass tier 3. Final inclusions and pricing will be updated soon.",
        perks: "Inclusions TBA",
      },
    ],
    treasurers: [
      {
        id: "tr-1",
        name: "Treasurer Placeholder 1",
        role: "Festival Treasurer (NRSMC Festival Committee)",
        phone: "+91 00000 00001 (Placeholder)",
        note: "Contact for Total Pass & Mediquerium Pass issuance",
      },
      {
        id: "tr-2",
        name: "Treasurer Placeholder 2",
        role: "Co-Treasurer (NRSMC Festival Committee)",
        phone: "+91 00000 00002 (Placeholder)",
        note: "Contact for pass queries & group registrations",
      },
    ],
    competitions: [],
    defaultCollegePlaceholder: "Your College / Institution Name",
  },
  contactSection: {
    pillLabel: "UNION & ORGANISERS",
    headline: "GOT QUESTIONS? PING THE UNION!",
    description:
      "Need pass info, Mediquerium cohort details, or Ecstacy stage updates? Reach out to our union coordinators or drop a question on the Zine Wall.",
    contacts: [
      {
        id: "ct-1",
        initials: "U1",
        role: "Union Coordinator (Placeholder)",
        name: "Union Placeholder 1",
        org: "NRSMC Students' Union",
        phone: "+91 00000 00001 (Placeholder)",
        accent: "pink",
      },
      {
        id: "ct-2",
        initials: "U2",
        role: "Mediquerium Desk (Placeholder)",
        name: "Union Placeholder 2",
        org: "NRSMC Academic Wing",
        phone: "+91 00000 00002 (Placeholder)",
        accent: "cyan",
      },
      {
        id: "ct-3",
        initials: "U3",
        role: "Ecstacy Desk (Placeholder)",
        name: "Union Placeholder 3",
        org: "NRSMC Cultural Wing",
        phone: "+91 00000 00003 (Placeholder)",
        accent: "lime",
      },
    ],
    venueAddress:
      "Academic Building, Nil Ratan Sircar Medical College & Hospital (NRSMCH), 138 AJC Bose Road, Sealdah, Kolkata 700014",
    formTitle: "DROP A NOTE ON THE ZINE WALL",
    formSubtitle: "Questions about passes, Mediquerium cohorts, or Ecstacy? Send a note below.",
    formTopics: [
      "General Info & Box Office",
      "Mediquerium (Academic Wing)",
      "Ecstacy (Cultural Wing)",
      "Other Questions",
    ],
    formBadge: "Ping us anytime!",
  },
  footer: {
    tagline:
      "ECSTACY & Mediquerium — Official 5-day annual fest of Nil Ratan Sircar Medical College & Hospital, Kolkata (Jan 7–11).",
    quickLinks: [
      { id: "f-spirit", label: "NRS Spirit", href: "#campus-spirit" },
      { id: "f-wings", label: "2 Wings", href: "#festival-wings" },
      { id: "f-lineup", label: "Event Lineup", href: "#event-lineup" },
      { id: "f-scrapbook", label: "Scrapbook Vault", href: "#scrapbook-vault" },
      { id: "f-box", label: "Box Office", href: "#box-office" },
    ],
    policies: [
      { label: "Campus Code of Conduct", href: "#contact-wall" },
      { label: "Pass Guidelines", href: "#box-office" },
      { label: "Admin CMS Login", href: "/admin/login" },
    ],
    copyrightNote: "© 2027 NRSMC Festival Committee — ECSTACY & Mediquerium.",
  },
};
