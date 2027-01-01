export type AdminRole = "admin" | "super_admin";
export type EventCategory = "on_stage" | "off_stage" | "shows" | "academic" | "cultural";
export type EventStatus = "draft" | "published";

export interface AdminUserRow {
  id: string;
  email: string;
  role: AdminRole;
  created_at: string;
}

export interface AdminInvitationRow {
  id: string;
  email: string;
  role: AdminRole;
  invited_by: string | null;
  created_at: string;
  claimed_at: string | null;
}

export interface EventRow {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: EventCategory;
  event_date: string | null;
  venue: string;
  poster_url: string | null;
  registration_url: string | null;
  status: EventStatus;
  created_at: string;
  updated_at: string;
}

export interface FestivalContentRow {
  id: string;
  section_key: string;
  content: Record<string, unknown>;
  updated_at: string;
}

export interface MediaAssetRow {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export type ScrapbookCategory = "ACADEMIA" | "CULTURAL";
export type ScrapbookYearGroup = "2026" | "older";

export interface ScrapbookEntryRow {
  id: string;
  title: string;
  caption: string;
  category: ScrapbookCategory;
  year_group: ScrapbookYearGroup;
  image_url: string;
  storage_path: string | null;
  status: EventStatus;
  created_at: string;
}

export interface ArtistCarouselRow {
  id: string;
  name: string;
  role: string;
  day_label: string;
  poster_url: string;
  storage_path: string | null;
  display_order: number;
  status: EventStatus;
  created_at: string;
  updated_at: string;
}
