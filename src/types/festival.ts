export type AccentColor = "lime" | "pink" | "cyan" | "orange" | "violet" | "white" | "ink";

export type WingId = "on_stage" | "off_stage" | "shows";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface ArtistSlide {
  id: string;
  name: string;
  role: string;
  dayLabel: string;
  posterUrl?: string;
}

export interface HeroContent {
  dateLocationBadge: string;
  secondaryBadge?: string;
  countdownTargetIso?: string;
  countdownLabel?: string;
  headlineLines: [string, string, string];
  presenterLine: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  artworkSticker: string;
  artworkMeta: string;
  artworkHeadline: string;
  artworkActionLabel: string;
  artworkFloatingStat: string;
  artistSlides?: ArtistSlide[];
}

export interface MarqueeItem {
  id: string;
  text: string;
  accent: AccentColor;
}

export interface IntroHighlightCard {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  bgColor: "white" | "cyan" | "orange" | "lime";
  iconName: "stethoscope" | "landmark" | "sparkles";
}

export interface IntroStat {
  value: number;
  suffix?: string;
  label: string;
  bgClass?: string;
}

export interface IntroContent {
  pillLabel: string;
  headlineLines: string[];
  description: string;
  highlightedBrand: string;
  stats?: IntroStat[];
  cards: IntroHighlightCard[];
}

export interface FestivalWing {
  id: WingId;
  badgeLabel: string;
  scriptNote: string;
  title: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
  theme: "cyan" | "pink";
}

export interface FestivalEvent {
  id: string;
  slug: string;
  title: string;
  wing: WingId;
  wingLabel: string;
  dateTime: string;
  venue: string;
  shortDescription: string;
  fullDescription: string;
  teamSize: string;
  prizeNote?: string;
  rules: string[];
  ctaColor: "cyan" | "lime" | "pink" | "orange";
  iconName: "brain" | "scissors" | "microscope" | "compass" | "music" | "shirt" | "flame" | "star";
  artworkTheme: "cyan" | "pink" | "lime" | "orange" | "violet";
  posterUrl?: string | null;
  registrationUrl?: string | null;
  status: "published" | "draft";
}

export interface ScrapbookEntry {
  id: string;
  edition: string;
  yearGroup?: "2026" | "older";
  tag: string;
  title: string;
  caption: string;
  imageUrl?: string | null;
  tapeColor: "lime" | "cyan" | "pink" | "orange";
  badgeText?: string;
  isVideo?: boolean;
  artworkTheme: "ink" | "cyan" | "orange" | "pink" | "lime";
}

export interface PassTier {
  id: string;
  badge: string;
  badgeColor: "pink" | "cyan" | "orange" | "violet";
  cardBg: "lime" | "white";
  priceLabel: string;
  title: string;
  description: string;
  perks: string;
}

export interface ContactPerson {
  id: string;
  initials: string;
  role: string;
  name: string;
  org: string;
  phone: string;
  accent: "pink" | "cyan" | "lime";
}

export interface TreasurerContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  note?: string;
}

export interface FestivalSiteData {
  brand: {
    name: string;
    editionBadge: string;
    subtitle: string;
    demoNotice: string;
  };
  navigation: NavItem[];
  boxOfficeCta: { label: string; href: string };
  hero: HeroContent;
  marquee: MarqueeItem[];
  intro: IntroContent;
  wingsSection: {
    pillLabel: string;
    headlineStart: string;
    headlineAccent: string;
    wings: [FestivalWing, FestivalWing];
  };
  lineupSection: {
    pillLabel: string;
    headline: string;
    events: FestivalEvent[];
  };
  scrapbookSection: {
    pillLabel: string;
    headline: string;
    description: string;
    editions: string[];
    entries: ScrapbookEntry[];
  };
  boxOfficeSection: {
    pillLabel: string;
    headline: string;
    subtitle: string;
    salesEnabled: boolean;
    salesNotice: string;
    tiers: PassTier[];
    treasurers?: TreasurerContact[];
    competitions: string[];
    defaultCollegePlaceholder: string;
  };
  contactSection: {
    pillLabel: string;
    headline: string;
    description: string;
    contacts: ContactPerson[];
    venueAddress: string;
    venuePins?: { id: string; name: string; label: string }[];
    zineEmail?: string;
    formTitle: string;
    formSubtitle: string;
    formTopics: string[];
    formBadge: string;
  };
  footer: {
    tagline: string;
    socials?: {
      id: string;
      platform: "whatsapp" | "instagram" | "facebook";
      label: string;
      href: string;
    }[];
    quickLinks: NavItem[];
    policies: { label: string; href: string }[];
    copyrightNote: string;
    creditNote?: string;
  };
}
