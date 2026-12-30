import type { FestivalSiteData } from "@/types/festival";

/**
 * Typed mock dataset structured for future CMS integration.
 * Updated with ECSTASY 2K26 NRSMCH details.
 */
export const FESTIVAL_MOCK_DATA: FestivalSiteData = {
  brand: {
    name: "ECSTASY",
    editionBadge: "'26",
    subtitle: "NRSMCH Kolkata • Est. 1873",
    demoNotice: "ECSTASY '26 — NRSMCH KOLKATA",
  },
  navigation: [
    { id: "spirit", label: "NRS Spirit", href: "#campus-spirit" },
    { id: "lineup", label: "Event Lineup", href: "#event-lineup" },
    { id: "scrapbook", label: "Scrapbook Vault", href: "#scrapbook-vault" },
    { id: "contact", label: "Zine Wall", href: "#contact-wall" },
  ],
  boxOfficeCta: {
    label: "FEST PASS",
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
      "Five high-energy days where wards and lecture halls give way to an electric art-and-science carnival—uniting ECSTASY, our annual cultural extravaganza, across every batch at NRSMCH.",
    primaryCta: {
      label: "VIEW FEST PASSES",
      href: "#box-office",
    },
    secondaryCta: {
      label: "OPEN SCRAPBOOK",
      href: "#scrapbook-vault",
    },
    artworkSticker: "Echoes of Euphoria • 2K26!",
    artworkMeta: "NRSMCH ACADEMIC BUILDING",
    artworkHeadline: "5 DAYS • ONE CAMPUS",
    artworkActionLabel: "LINEUP",
    artworkFloatingStat: "4,000+ FOOTFALL",
    artistSlides: [
      {
        id: "art-1",
        name: "Invited Artist 1",
        role: "Headline Night • Poster Coming Soon",
        dayLabel: "DAY 4 • SHOWS",
      },
      {
        id: "art-2",
        name: "Invited Artist 2",
        role: "Live Band Showcase • Poster Coming Soon",
        dayLabel: "DAY 5 • SHOWS",
      },
      {
        id: "art-3",
        name: "Invited Artist 3",
        role: "DJ & Pro-Nite • Poster Coming Soon",
        dayLabel: "JAN 7–11 • NRSMCH",
      },
    ],
  },
  marquee: [
    { id: "m1", text: "NRSMC FESTIVAL COMMITTEE", accent: "white" },
    { id: "m2", text: "ECSTASY 2K26 • ECHOES OF EUPHORIA", accent: "lime" },
    { id: "m3", text: "ON STAGE • OFF STAGE • SHOWS", accent: "cyan" },
    { id: "m4", text: "JANUARY 7–11 • NRSMCH KOLKATA", accent: "pink" },
    { id: "m5", text: "FIVE DAYS OF MUSIC, SPORTS, ART & CAMPUS SPIRIT", accent: "orange" },
  ],
  intro: {
    pillLabel: "From Wards to Main Stage!",
    headlineLines: ["ONE CAMPUS.", "EVERY", "BATCH."],
    highlightedBrand: "ECSTASY",
    description:
      "Built around NRSMCH's legendary camaraderie, this five-day celebration brings 1st-year freshers, senior batches, interns, and residents together on one campus.",
    stats: [
      { value: 5, label: "Fest Days", bgClass: "bg-lime" },
      { value: 3, label: "Event Tracks", bgClass: "bg-white" },
      { value: 4000, suffix: "+", label: "Footfall", bgClass: "bg-cyan" },
    ],
    cards: [
      {
        id: "c1",
        eyebrow: "No Hierarchy, Pure Vibe",
        title: "All-Batch Brotherhood",
        description:
          "Freshers team up with seniors for challenges by day, while interns and residents trade scrubs for guitars on the main stage by night.",
        bgColor: "white",
        iconName: "stethoscope",
      },
      {
        id: "c3",
        eyebrow: "Brainwaves + Basslines",
        title: "Science Meets Rebellion",
        description:
          "Compete in sports and games by day and cheer for live bands under the lights at night.",
        bgColor: "orange",
        iconName: "sparkles",
      },
    ],
  },
  wingsSection: {
    pillLabel: "ECSTASY 2K26",
    headlineStart: "THE HEARTBEAT OF ",
    headlineAccent: "NRSMCH",
    wings: [
      {
        id: "off_stage",
        badgeLabel: "OFF STAGE",
        scriptNote: "Sharp Minds!",
        title: "OFF STAGE",
        description: "Quizzes, debates, literary battles, and creative challenges.",
        highlights: ["Lineup Announced in Events"],
        ctaLabel: "EXPLORE OFF STAGE",
        theme: "cyan",
      },
      {
        id: "on_stage",
        badgeLabel: "ON STAGE & SHOWS",
        scriptNote: "Unfiltered Energy!",
        title: "ECSTASY",
        description: "Five nights of music, dance, fashion, and live headline shows.",
        highlights: ["Lineup Announced in Events"],
        ctaLabel: "EXPLORE ON STAGE",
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
      "Photos and videos from ECSTASY at NRSMCH. Media will be updated soon.",
    editions: ["CULTURAL"],
    entries: [
      {
        id: "sb-2",
        edition: "CULTURAL",
        yearGroup: "2026",
        tag: "ECSTASY 2K26",
        title: "Ecstasy Stage Reel (Placeholder)",
        caption: "Aftermovie and stage performance clips from Ecstasy cultural nights will be added here.",
        tapeColor: "pink",
        badgeText: "VIDEO",
        isVideo: true,
        artworkTheme: "ink",
      },
    ],
  },
  boxOfficeSection: {
    pillLabel: "PASSES & TREASURERS DESK",
    headline: "FESTIVAL BOX OFFICE",
    subtitle: "",
    salesEnabled: false,
    salesNotice: "Contact for Ecstasy Guest Pass",
    tiers: [],
    treasurers: [
      {
        id: "tr-1",
        name: "Hanspal Sharma",
        role: "Joint Treasurer",
        phone: "+91 76673 78163",
        note: "Contact for Ecstasy Guest Pass",
      },
      {
        id: "tr-2",
        name: "Ankit Saha",
        role: "Joint Treasurer",
        phone: "+91 86952 49852",
        note: "Contact for Ecstasy Guest Pass",
      },
    ],
    competitions: [],
    defaultCollegePlaceholder: "Your College / Institution Name",
  },
  contactSection: {
    pillLabel: "FESTIVAL COMMITTEE",
    headline: "GOT QUESTIONS? PING US!",
    description:
      "Need pass info or Ecstasy event updates? Reach out to our organising committee or drop a question on the Zine Wall.",
    contacts: [
      {
        id: "ct-1",
        initials: "OS",
        role: "President",
        name: "Omprakash Nirmal Sasmal",
        org: "NRSMC Festival Committee",
        phone: "+91 62943 44029",
        accent: "pink",
      },
      {
        id: "ct-2",
        initials: "VP",
        role: "Organizing Secretary",
        name: "Vishal Prasad",
        org: "NRSMC Festival Committee",
        phone: "+91 62005 24892",
        accent: "cyan",
      },
    ],
    venueAddress:
      "Academic Building, Nil Ratan Sircar Medical College & Hospital (NRSMCH), 138 AJC Bose Road, Sealdah, Kolkata 700014",
    venuePins: [
      { id: "pin-ground", name: "Ground", label: "Main Ground (NRSMCH)" },
      { id: "pin-snllt", name: "SNLLT", label: "SNLLT Lecture Theatre" },
      { id: "pin-charaka", name: "Charaka LT", label: "Charaka Lecture Theatre" },
    ],
    zineEmail: "anamitraforwork@gmail.com",
    formTitle: "DROP A NOTE ON THE ZINE WALL",
    formSubtitle: "Questions about passes or Ecstasy events? Your note is sent directly to the committee inbox.",
    formTopics: [
      "General Info & Fest Pass",
      "On Stage Events",
      "Off Stage Events",
      "Shows & Pro-Nites",
    ],
    formBadge: "Ping us anytime!",
  },
  footer: {
    tagline:
      "ECSTASY 2K26 — Official 5-day annual fest of Nil Ratan Sircar Medical College & Hospital, Kolkata (Jan 7–11).",
    socials: [
      {
        id: "soc-whatsapp",
        platform: "whatsapp",
        label: "WhatsApp Channel",
        href: "https://whatsapp.com/channel/0029Vb9R7GSBFLgRT1tUH80X",
      },
      {
        id: "soc-instagram",
        platform: "instagram",
        label: "Instagram",
        href: "https://www.instagram.com/ecstasy_nrsmc26?dmpr=MXF2cnh5d3c3aWgwYw==",
      },
      {
        id: "soc-facebook",
        platform: "facebook",
        label: "Facebook",
        href: "https://www.facebook.com/festember24/",
      },
    ],
    quickLinks: [
      { id: "f-spirit", label: "NRS Spirit", href: "#campus-spirit" },
      { id: "f-lineup", label: "Event Lineup", href: "#event-lineup" },
      { id: "f-scrapbook", label: "Scrapbook Vault", href: "#scrapbook-vault" },
      { id: "f-box", label: "Fest Pass", href: "#box-office" },
    ],
    policies: [
      { label: "Admin CMS Login", href: "/admin/login" },
    ],
    copyrightNote: "© 2027 NRSMC Festival Committee — ECSTASY 2K26.",
    creditNote: "Built by Anamitra • Batch of 2024",
  },
};
