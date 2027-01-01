import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const MAX_MEDIA_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const eventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(160, "Title must be 160 characters or fewer."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
  description: z.string().trim().max(4000, "Description is too long."),
  category: z.enum(["on_stage", "off_stage", "shows", "academic", "cultural"]),
  event_date: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : null)),
  venue: z.string().trim().max(200, "Venue is too long."),
  poster_url: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : null))
    .refine(
      (val) =>
        val === null ||
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("/"),
      "Poster URL must be a valid http(s) URL or relative path."
    ),
  registration_url: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : null))
    .refine(
      (val) =>
        val === null ||
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("#"),
      "Registration URL must start with https://, http://, or #."
    ),
  status: z.enum(["draft", "published"]),
});

export const sectionContentSchema = z.object({
  section_key: z
    .string()
    .trim()
    .regex(/^[a-z0-9_]+$/, "Invalid section key."),
  content_json: z.string().min(2, "Content JSON is required."),
});

export const adminInviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email address is required."),
  role: z.enum(["admin", "super_admin"]),
});

export const scrapbookUploadSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(160, "Title must be 160 characters or fewer."),
  caption: z.string().trim().max(1000, "Caption is too long."),
  category: z.enum(["ACADEMIA", "CULTURAL"]),
  year_group: z.enum(["2026", "older"]),
});

export const artistCarouselSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Artist name must be at least 2 characters.")
    .max(160, "Artist name must be 160 characters or fewer."),
  role: z.string().trim().max(200, "Role/subtitle is too long."),
  day_label: z.string().trim().max(80, "Day label is too long."),
  poster_url: z
    .string()
    .trim()
    .min(1, "Poster image or URL is required.")
    .refine(
      (val) =>
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("/"),
      "Poster URL must be a valid http(s) URL or relative path."
    ),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  status: z.enum(["draft", "published"]),
});

export function sanitizeStorageFileName(originalName: string): string {
  const cleaned = originalName
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-");
  return cleaned || "upload.png";
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
