"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  Image as ImageIcon,
  Loader2,
  Music2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  ArtistCarouselRow,
  EventRow,
  ScrapbookEntryRow,
  ScrapbookYearGroup,
} from "@/types/database";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_MEDIA_FILE_BYTES,
  slugifyTitle,
} from "@/lib/validation/cms";
import {
  createCarouselSlideAction,
  createEventAction,
  deleteCarouselSlideAction,
  deleteEventAction,
  deleteScrapbookEntryAction,
  updateCarouselSlideAction,
  updateEventAction,
  uploadToScrapbookAction,
} from "@/app/admin/actions";

interface SimpleAdminHubProps {
  events: EventRow[];
  scrapbookEntries: ScrapbookEntryRow[];
  carouselSlides: ArtistCarouselRow[];
}

type TopSection = "home" | "scrapbook" | "events" | "carousel";
type ScrapbookAction = "upload" | "delete";
type EventsAction = "create" | "edit";

export function SimpleAdminHub({
  events,
  scrapbookEntries,
  carouselSlides,
}: SimpleAdminHubProps) {
  const router = useRouter();
  const [section, setSection] = useState<TopSection>("home");
  const [sbAction, setSbAction] = useState<ScrapbookAction>("upload");
  const [sbYear, setSbYear] = useState<ScrapbookYearGroup>("2026");

  const [evAction, setEvAction] = useState<EventsAction>("create");
  const [editingEvent, setEditingEvent] = useState<EventRow | null>(null);

  const [carAction, setCarAction] = useState<EventsAction>("create");
  const [editingSlide, setEditingSlide] = useState<ArtistCarouselRow | null>(null);

  // Create Event state
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newSlugTouched, setNewSlugTouched] = useState(false);

  // Edit Event state
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editCategory, setEditCategory] = useState<
    "on_stage" | "off_stage" | "shows" | "academic" | "cultural"
  >("on_stage");
  const [editDate, setEditDate] = useState("");
  const [editVenue, setEditVenue] = useState("");
  const [editPosterUrl, setEditPosterUrl] = useState("");
  const [editRegUrl, setEditRegUrl] = useState("");
  const [editStatus, setEditStatus] = useState<"draft" | "published">("published");
  const [editDesc, setEditDesc] = useState("");

  // Edit Carousel Slide state
  const [slideName, setSlideName] = useState("");
  const [slideRole, setSlideRole] = useState("");
  const [slideDayLabel, setSlideDayLabel] = useState("");
  const [slidePosterUrl, setSlidePosterUrl] = useState("");
  const [slideOrder, setSlideOrder] = useState("0");
  const [slideStatus, setSlideStatus] = useState<"draft" | "published">("published");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const clearFeedback = () => {
    setError(null);
    setSuccess(null);
  };

  const validateFile = (file: File | null | undefined): string | null => {
    if (!file || file.size === 0) return null;
    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      return "Only JPEG, PNG, WebP, and GIF images are allowed.";
    }
    if (file.size > MAX_MEDIA_FILE_BYTES) {
      return "File exceeds the 5 MB limit.";
    }
    return null;
  };

  const startEditingEvent = (ev: EventRow) => {
    clearFeedback();
    setEditingEvent(ev);
    setEditTitle(ev.title);
    setEditSlug(ev.slug);
    setEditCategory(ev.category);
    setEditDate(ev.event_date ? ev.event_date.slice(0, 16) : "");
    setEditVenue(ev.venue ?? "");
    setEditPosterUrl(ev.poster_url ?? "");
    setEditRegUrl(ev.registration_url ?? "");
    setEditStatus(ev.status);
    setEditDesc(ev.description ?? "");
  };

  const startEditingSlide = (slide: ArtistCarouselRow) => {
    clearFeedback();
    setEditingSlide(slide);
    setSlideName(slide.name);
    setSlideRole(slide.role ?? "");
    setSlideDayLabel(slide.day_label ?? "");
    setSlidePosterUrl(slide.poster_url);
    setSlideOrder(String(slide.display_order ?? 0));
    setSlideStatus(slide.status);
  };

  const handleCreateSlide = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearFeedback();

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("poster_file") as HTMLInputElement | null;
    const posterFile = fileInput?.files?.[0];
    const urlInput = form.elements.namedItem("poster_url") as HTMLInputElement | null;
    if ((!posterFile || posterFile.size === 0) && !urlInput?.value.trim()) {
      setError("Please upload a poster image or provide a poster URL.");
      return;
    }
    const fileErr = validateFile(posterFile);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    const formData = new FormData(form);
    startTransition(async () => {
      try {
        const res = await createCarouselSlideAction(formData);
        if (!res.ok) {
          setError(res.error ?? "Failed to add carousel slide.");
          return;
        }
        form.reset();
        setSuccess("Artist added to Hero Carousel!");
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Upload failed (check file size is under 5 MB)."
        );
      }
    });
  };

  const handleUpdateSlide = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingSlide) return;
    clearFeedback();

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("poster_file") as HTMLInputElement | null;
    const fileErr = validateFile(fileInput?.files?.[0]);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    const formData = new FormData(form);
    startTransition(async () => {
      try {
        const res = await updateCarouselSlideAction(editingSlide.id, formData);
        if (!res.ok) {
          setError(res.error ?? "Failed to update carousel slide.");
          return;
        }
        setSuccess("Carousel slide updated!");
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update carousel slide."
        );
      }
    });
  };

  const handleDeleteSlide = () => {
    if (!editingSlide) return;
    if (!window.confirm(`Delete "${editingSlide.name}" from Carousel?`)) return;
    clearFeedback();
    setBusyId(editingSlide.id);

    startTransition(async () => {
      const res = await deleteCarouselSlideAction(
        editingSlide.id,
        editingSlide.storage_path
      );
      setBusyId(null);
      if (!res.ok) {
        setError(res.error ?? "Failed to delete carousel slide.");
        return;
      }
      setEditingSlide(null);
      setSuccess("Carousel slide deleted.");
      router.refresh();
    });
  };

  const handleScrapbookUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearFeedback();

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    if (!file || file.size === 0) {
      setError("Please select an image file.");
      return;
    }
    const fileErr = validateFile(file);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    const formData = new FormData(form);
    formData.set("year_group", sbYear);

    startTransition(async () => {
      const res = await uploadToScrapbookAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Failed to upload to scrapbook.");
        return;
      }
      form.reset();
      setSuccess(`Uploaded to Scrapbook (${sbYear === "older" ? "Older" : "2026"})!`);
      router.refresh();
    });
  };

  const handleScrapbookDelete = (entry: ScrapbookEntryRow) => {
    if (!window.confirm(`Delete "${entry.title}"?`)) return;
    clearFeedback();
    setBusyId(entry.id);

    startTransition(async () => {
      const res = await deleteScrapbookEntryAction(entry.id, entry.storage_path);
      setBusyId(null);
      if (!res.ok) {
        setError(res.error ?? "Failed to delete scrapbook entry.");
        return;
      }
      setSuccess(`Deleted "${entry.title}".`);
      router.refresh();
    });
  };

  const handleCreateEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearFeedback();

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("poster_file") as HTMLInputElement | null;
    const fileErr = validateFile(fileInput?.files?.[0]);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    const formData = new FormData(form);
    startTransition(async () => {
      const res = await createEventAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Failed to create event.");
        return;
      }
      form.reset();
      setNewTitle("");
      setNewSlug("");
      setNewSlugTouched(false);
      setSuccess("Event created! Published events are now live on the website.");
      router.refresh();
    });
  };

  const handleUpdateEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingEvent) return;
    clearFeedback();

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateEventAction(editingEvent.id, formData);
      if (!res.ok) {
        setError(res.error ?? "Failed to update event.");
        return;
      }
      setSuccess("Event updated!");
      router.refresh();
    });
  };

  const handleDeleteEvent = () => {
    if (!editingEvent) return;
    if (!window.confirm(`Delete "${editingEvent.title}" permanently?`)) return;
    clearFeedback();
    setBusyId(editingEvent.id);

    startTransition(async () => {
      const res = await deleteEventAction(editingEvent.id);
      setBusyId(null);
      if (!res.ok) {
        setError(res.error ?? "Failed to delete event.");
        return;
      }
      setEditingEvent(null);
      setSuccess("Event deleted.");
      router.refresh();
    });
  };

  const filteredScrapbook = scrapbookEntries.filter(
    (entry) => entry.year_group === sbYear
  );

  return (
    <div className="space-y-8">
      {/* Home: Three Simple Cards (Scrapbook, Events, Carousel) */}
      {section === "home" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => {
              clearFeedback();
              setSection("scrapbook");
            }}
            className="flex flex-col items-start justify-between rounded-[24px] fest-border bg-cyan p-8 text-left text-void fest-shadow transition-transform hover:-translate-y-1"
          >
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl fest-border bg-void text-cyan">
              <ImageIcon className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="mt-6">
              <h1 className="font-display text-2xl font-black uppercase">
                Scrapbook
              </h1>
              <p className="mt-1.5 text-sm font-bold opacity-85">
                Upload or delete photos for 2026 and Older editions.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              clearFeedback();
              setSection("events");
            }}
            className="flex flex-col items-start justify-between rounded-[24px] fest-border bg-lime p-8 text-left text-void fest-shadow transition-transform hover:-translate-y-1"
          >
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl fest-border bg-void text-lime">
              <Calendar className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="mt-6">
              <h1 className="font-display text-2xl font-black uppercase">
                Events
              </h1>
              <p className="mt-1.5 text-sm font-bold opacity-85">
                Create new events or edit &amp; delete existing ones.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              clearFeedback();
              setSection("carousel");
            }}
            className="flex flex-col items-start justify-between rounded-[24px] fest-border bg-pink p-8 text-left text-chrome fest-shadow transition-transform hover:-translate-y-1"
          >
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl fest-border bg-void text-pink">
              <Music2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="mt-6">
              <h1 className="font-display text-2xl font-black uppercase">
                Carousel
              </h1>
              <p className="mt-1.5 text-sm font-bold opacity-90">
                Add, edit, or delete invited artist posters in the Hero carousel.
              </p>
            </div>
          </button>
        </div>
      )}

      {/* Scrapbook View */}
      {section === "scrapbook" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setSection("home");
              }}
              className="inline-flex items-center gap-2 rounded-xl fest-border bg-smolder px-4 py-2 text-xs font-extrabold uppercase text-chrome hover:bg-void"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>

            <h1 className="font-display text-2xl font-black uppercase text-cyan">
              Scrapbook
            </h1>
          </div>

          {/* Upload / Delete Toggle */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setSbAction("upload");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl fest-border py-3 font-display text-xs font-extrabold uppercase ${
                sbAction === "upload"
                  ? "bg-cyan text-void fest-shadow-sm"
                  : "bg-smolder text-chrome"
              }`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Upload</span>
            </button>

            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setSbAction("delete");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl fest-border py-3 font-display text-xs font-extrabold uppercase ${
                sbAction === "delete"
                  ? "bg-pink text-chrome fest-shadow-sm"
                  : "bg-smolder text-chrome"
              }`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>

          {/* Year Selector: 2026 or Older */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-extrabold uppercase text-ink-muted">
              Year:
            </span>
            {(
              [
                { id: "2026", label: "2026" },
                { id: "older", label: "Older" },
              ] as const
            ).map((yr) => (
              <button
                key={yr.id}
                type="button"
                onClick={() => {
                  clearFeedback();
                  setSbYear(yr.id);
                }}
                className={`rounded-full fest-border px-5 py-1.5 font-display text-xs font-extrabold uppercase ${
                  sbYear === yr.id
                    ? "bg-lime text-void"
                    : "bg-smolder text-chrome"
                }`}
              >
                {yr.label}
              </button>
            ))}
          </div>

          {/* Scrapbook -> Upload */}
          {sbAction === "upload" && (
            <form
              onSubmit={handleScrapbookUpload}
              className="space-y-4 rounded-2xl fest-border bg-smolder p-6 fest-shadow"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sb-title" className="block text-xs font-extrabold uppercase">
                    Title *
                  </label>
                  <input
                    id="sb-title"
                    name="title"
                    type="text"
                    required
                    placeholder="Memory title"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="sb-cat" className="block text-xs font-extrabold uppercase">
                    Section *
                  </label>
                  <select
                    id="sb-cat"
                    name="category"
                    defaultValue="CULTURAL"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
                  >
                    <option value="ACADEMIA">ACADEMIA</option>
                    <option value="CULTURAL">CULTURAL</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="sb-file" className="block text-xs font-extrabold uppercase">
                  Photo * (Max 5 MB)
                </label>
                <input
                  id="sb-file"
                  name="file"
                  type="file"
                  required
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-1.5 block w-full rounded-xl fest-border bg-void px-3 py-2 text-xs text-chrome"
                />
              </div>

              <div>
                <label htmlFor="sb-caption" className="block text-xs font-extrabold uppercase">
                  Caption
                </label>
                <textarea
                  id="sb-caption"
                  name="caption"
                  rows={2}
                  placeholder="Optional caption..."
                  className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2 text-sm text-chrome"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-xl fest-border bg-cyan px-5 py-2.5 font-display text-xs font-extrabold uppercase text-void fest-shadow-sm disabled:opacity-70"
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Upload to {sbYear === "older" ? "Older" : "2026"}</span>
                </button>
              </div>
            </form>
          )}

          {/* Scrapbook -> Delete */}
          {sbAction === "delete" && (
            <div className="space-y-4">
              {filteredScrapbook.length === 0 ? (
                <div className="rounded-2xl fest-border bg-smolder p-8 text-center text-sm text-ink-muted">
                  No scrapbook entries found for{" "}
                  <strong>{sbYear === "older" ? "Older" : "2026"}</strong>.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredScrapbook.map((entry) => {
                    const isDeleting = isPending && busyId === entry.id;
                    return (
                      <div
                        key={entry.id}
                        className="flex flex-col justify-between overflow-hidden rounded-2xl fest-border bg-smolder"
                      >
                        <div className="relative h-36 border-b-2 border-chrome bg-void">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={entry.image_url}
                            alt={entry.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute left-2 top-2 rounded-md border border-chrome bg-void px-2 py-0.5 text-[10px] font-black uppercase text-lime">
                            {entry.category}
                          </span>
                        </div>
                        <div className="p-3.5">
                          <p className="truncate font-display text-sm font-bold text-chrome">
                            {entry.title}
                          </p>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleScrapbookDelete(entry)}
                            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-chrome bg-pink py-2 text-xs font-extrabold uppercase text-chrome disabled:opacity-60"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Events View */}
      {section === "events" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setEditingEvent(null);
                setSection("home");
              }}
              className="inline-flex items-center gap-2 rounded-xl fest-border bg-smolder px-4 py-2 text-xs font-extrabold uppercase text-chrome hover:bg-void"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>

            <h1 className="font-display text-2xl font-black uppercase text-lime">
              Events
            </h1>
          </div>

          {/* Create / Edit Toggle */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setEditingEvent(null);
                setEvAction("create");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl fest-border py-3 font-display text-xs font-extrabold uppercase ${
                evAction === "create"
                  ? "bg-lime text-void fest-shadow-sm"
                  : "bg-smolder text-chrome"
              }`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create</span>
            </button>

            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setEditingEvent(null);
                setEvAction("edit");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl fest-border py-3 font-display text-xs font-extrabold uppercase ${
                evAction === "edit"
                  ? "bg-cyan text-void fest-shadow-sm"
                  : "bg-smolder text-chrome"
              }`}
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>Edit ({events.length})</span>
            </button>
          </div>

          {/* Events -> Create */}
          {evAction === "create" && (
            <form
              onSubmit={handleCreateEvent}
              className="space-y-4 rounded-2xl fest-border bg-smolder p-6 fest-shadow"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ce-title" className="block text-xs font-extrabold uppercase">
                    Event Name *
                  </label>
                  <input
                    id="ce-title"
                    name="title"
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewTitle(val);
                      if (!newSlugTouched) setNewSlug(slugifyTitle(val));
                    }}
                    placeholder="e.g. Battle of Bands"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ce-slug" className="block text-xs font-extrabold uppercase">
                    Slug *
                  </label>
                  <input
                    id="ce-slug"
                    name="slug"
                    type="text"
                    required
                    value={newSlug}
                    onChange={(e) => {
                      setNewSlugTouched(true);
                      setNewSlug(e.target.value);
                    }}
                    placeholder="battle-of-bands"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 font-mono text-sm text-chrome"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="ce-cat" className="block text-xs font-extrabold uppercase">
                    Category *
                  </label>
                  <select
                    id="ce-cat"
                    name="category"
                    defaultValue="on_stage"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
                  >
                    <option value="on_stage">On Stage</option>
                    <option value="off_stage">Off Stage</option>
                    <option value="shows">Shows</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ce-date" className="block text-xs font-extrabold uppercase">
                    Date &amp; Time
                  </label>
                  <input
                    id="ce-date"
                    name="event_date"
                    type="datetime-local"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ce-status" className="block text-xs font-extrabold uppercase">
                    Status *
                  </label>
                  <select
                    id="ce-status"
                    name="status"
                    defaultValue="published"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ce-venue" className="block text-xs font-extrabold uppercase">
                    Venue
                  </label>
                  <input
                    id="ce-venue"
                    name="venue"
                    type="text"
                    placeholder="e.g. NRSMCH Academic Building"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ce-poster" className="block text-xs font-extrabold uppercase">
                    Poster Image (Optional • Max 5 MB)
                  </label>
                  <input
                    id="ce-poster"
                    name="poster_file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="mt-1.5 block w-full rounded-xl fest-border bg-void px-3 py-2 text-xs text-chrome"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ce-reg" className="block text-xs font-extrabold uppercase">
                  Registration URL (Optional)
                </label>
                <input
                  id="ce-reg"
                  name="registration_url"
                  type="text"
                  placeholder="https://... or #box-office"
                  className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                />
              </div>

              <div>
                <label htmlFor="ce-desc" className="block text-xs font-extrabold uppercase">
                  Description
                </label>
                <textarea
                  id="ce-desc"
                  name="description"
                  rows={3}
                  placeholder="Event description..."
                  className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2 text-sm text-chrome"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase text-void fest-shadow-sm disabled:opacity-70"
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Create Event</span>
                </button>
              </div>
            </form>
          )}

          {/* Events -> Edit (List or Inline Editor with Delete) */}
          {evAction === "edit" && !editingEvent && (
            <div className="space-y-3">
              {events.length === 0 ? (
                <div className="rounded-2xl fest-border bg-smolder p-8 text-center text-sm text-ink-muted">
                  No events created yet. Switch to <strong>Create</strong> to add one.
                </div>
              ) : (
                events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => startEditingEvent(ev)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl fest-border bg-smolder p-4 text-left transition-colors hover:bg-void"
                  >
                    <div>
                      <p className="font-display text-sm font-black text-chrome">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {ev.category} • {ev.venue || "Venue TBA"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border border-chrome px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          ev.status === "published"
                            ? "bg-lime text-void"
                            : "bg-void text-ink-muted"
                        }`}
                      >
                        {ev.status}
                      </span>
                      <span className="rounded-lg border border-chrome bg-cyan px-2.5 py-1 text-xs font-extrabold text-void">
                        Edit
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {evAction === "edit" && editingEvent && (
            <form
              onSubmit={handleUpdateEvent}
              className="space-y-4 rounded-2xl fest-border bg-smolder p-6 fest-shadow"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-black uppercase text-cyan">
                  Edit: {editingEvent.title}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setEditingEvent(null);
                  }}
                  className="text-xs font-extrabold uppercase text-ink-muted hover:text-chrome"
                >
                  ← All Events
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ee-title" className="block text-xs font-extrabold uppercase">
                    Event Name *
                  </label>
                  <input
                    id="ee-title"
                    name="title"
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ee-slug" className="block text-xs font-extrabold uppercase">
                    Slug *
                  </label>
                  <input
                    id="ee-slug"
                    name="slug"
                    type="text"
                    required
                    value={editSlug}
                    onChange={(e) => setEditSlug(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 font-mono text-sm text-chrome"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="ee-cat" className="block text-xs font-extrabold uppercase">
                    Category *
                  </label>
                  <select
                    id="ee-cat"
                    name="category"
                    value={editCategory}
                    onChange={(e) =>
                      setEditCategory(
                        e.target.value as "on_stage" | "off_stage" | "shows"
                      )
                    }
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
                  >
                    <option value="on_stage">On Stage</option>
                    <option value="off_stage">Off Stage</option>
                    <option value="shows">Shows</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ee-date" className="block text-xs font-extrabold uppercase">
                    Date &amp; Time
                  </label>
                  <input
                    id="ee-date"
                    name="event_date"
                    type="datetime-local"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ee-status" className="block text-xs font-extrabold uppercase">
                    Status *
                  </label>
                  <select
                    id="ee-status"
                    name="status"
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as "draft" | "published")
                    }
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ee-venue" className="block text-xs font-extrabold uppercase">
                    Venue
                  </label>
                  <input
                    id="ee-venue"
                    name="venue"
                    type="text"
                    value={editVenue}
                    onChange={(e) => setEditVenue(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ee-poster" className="block text-xs font-extrabold uppercase">
                    Poster URL
                  </label>
                  <input
                    id="ee-poster"
                    name="poster_url"
                    type="text"
                    value={editPosterUrl}
                    onChange={(e) => setEditPosterUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ee-reg" className="block text-xs font-extrabold uppercase">
                  Registration URL
                </label>
                <input
                  id="ee-reg"
                  name="registration_url"
                  type="text"
                  value={editRegUrl}
                  onChange={(e) => setEditRegUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                />
              </div>

              <div>
                <label htmlFor="ee-desc" className="block text-xs font-extrabold uppercase">
                  Description
                </label>
                <textarea
                  id="ee-desc"
                  name="description"
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2 text-sm text-chrome"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-chrome/20 pt-4">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleDeleteEvent}
                  className="inline-flex items-center gap-2 rounded-xl fest-border bg-pink px-4 py-2.5 text-xs font-extrabold uppercase text-chrome disabled:opacity-60"
                >
                  {isPending && busyId === editingEvent.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  <span>Delete Event</span>
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase text-void fest-shadow-sm disabled:opacity-70"
                >
                  {isPending && !busyId ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Carousel View (Create / Edit with Delete inside Edit) */}
      {section === "carousel" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setEditingSlide(null);
                setSection("home");
              }}
              className="inline-flex items-center gap-2 rounded-xl fest-border bg-smolder px-4 py-2 text-xs font-extrabold uppercase text-chrome hover:bg-void"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>

            <h1 className="font-display text-2xl font-black uppercase text-pink">
              Artist Carousel
            </h1>
          </div>

          {/* Create / Edit Toggle */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setEditingSlide(null);
                setCarAction("create");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl fest-border py-3 font-display text-xs font-extrabold uppercase ${
                carAction === "create"
                  ? "bg-pink text-chrome fest-shadow-sm"
                  : "bg-smolder text-chrome"
              }`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Slide</span>
            </button>

            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setEditingSlide(null);
                setCarAction("edit");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl fest-border py-3 font-display text-xs font-extrabold uppercase ${
                carAction === "edit"
                  ? "bg-cyan text-void fest-shadow-sm"
                  : "bg-smolder text-chrome"
              }`}
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>Edit ({carouselSlides.length})</span>
            </button>
          </div>

          {/* Carousel -> Create */}
          {carAction === "create" && (
            <form
              onSubmit={handleCreateSlide}
              className="space-y-4 rounded-2xl fest-border bg-smolder p-6 fest-shadow"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cc-name" className="block text-xs font-extrabold uppercase">
                    Artist / Slide Name *
                  </label>
                  <input
                    id="cc-name"
                    name="name"
                    type="text"
                    required
                    placeholder="e.g. Fossils / Guest Artist"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="cc-day" className="block text-xs font-extrabold uppercase">
                    Day / Badge Label
                  </label>
                  <input
                    id="cc-day"
                    name="day_label"
                    type="text"
                    placeholder="e.g. DAY 5 • SHOWS"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="cc-role" className="block text-xs font-extrabold uppercase">
                    Subtitle / Role
                  </label>
                  <input
                    id="cc-role"
                    name="role"
                    type="text"
                    placeholder="e.g. Headline Live Performance"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="cc-order" className="block text-xs font-extrabold uppercase">
                    Display Order
                  </label>
                  <input
                    id="cc-order"
                    name="display_order"
                    type="number"
                    min={0}
                    defaultValue={0}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="cc-status" className="block text-xs font-extrabold uppercase">
                    Status *
                  </label>
                  <select
                    id="cc-status"
                    name="status"
                    defaultValue="published"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cc-file" className="block text-xs font-extrabold uppercase">
                    Poster Image * (Max 5 MB)
                  </label>
                  <input
                    id="cc-file"
                    name="poster_file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="mt-1.5 block w-full rounded-xl fest-border bg-void px-3 py-2 text-xs text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="cc-url" className="block text-xs font-extrabold uppercase">
                    Or Poster URL
                  </label>
                  <input
                    id="cc-url"
                    name="poster_url"
                    type="text"
                    placeholder="https://... (if not uploading a file)"
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-xl fest-border bg-pink px-5 py-2.5 font-display text-xs font-extrabold uppercase text-chrome fest-shadow-sm disabled:opacity-70"
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Add to Carousel</span>
                </button>
              </div>
            </form>
          )}

          {/* Carousel -> Edit List */}
          {carAction === "edit" && !editingSlide && (
            <div className="space-y-3">
              {carouselSlides.length === 0 ? (
                <div className="rounded-2xl fest-border bg-smolder p-8 text-center text-sm text-ink-muted">
                  No carousel slides added yet. Switch to <strong>Add Slide</strong> to upload one.
                </div>
              ) : (
                carouselSlides.map((slide) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => startEditingSlide(slide)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl fest-border bg-smolder p-4 text-left transition-colors hover:bg-void"
                  >
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.poster_url}
                        alt={slide.name}
                        className="h-12 w-12 rounded-xl border border-chrome object-cover"
                      />
                      <div>
                        <p className="font-display text-sm font-black text-chrome">
                          {slide.name}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Order #{slide.display_order} • {slide.day_label || "No day label"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border border-chrome px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          slide.status === "published"
                            ? "bg-lime text-void"
                            : "bg-void text-ink-muted"
                        }`}
                      >
                        {slide.status}
                      </span>
                      <span className="rounded-lg border border-chrome bg-cyan px-2.5 py-1 text-xs font-extrabold text-void">
                        Edit
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Carousel -> Edit Form with Delete */}
          {carAction === "edit" && editingSlide && (
            <form
              onSubmit={handleUpdateSlide}
              className="space-y-4 rounded-2xl fest-border bg-smolder p-6 fest-shadow"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-black uppercase text-pink">
                  Edit Slide: {editingSlide.name}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setEditingSlide(null);
                  }}
                  className="text-xs font-extrabold uppercase text-ink-muted hover:text-chrome"
                >
                  ← All Slides
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ec-name" className="block text-xs font-extrabold uppercase">
                    Artist / Slide Name *
                  </label>
                  <input
                    id="ec-name"
                    name="name"
                    type="text"
                    required
                    value={slideName}
                    onChange={(e) => setSlideName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ec-day" className="block text-xs font-extrabold uppercase">
                    Day / Badge Label
                  </label>
                  <input
                    id="ec-day"
                    name="day_label"
                    type="text"
                    value={slideDayLabel}
                    onChange={(e) => setSlideDayLabel(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="ec-role" className="block text-xs font-extrabold uppercase">
                    Subtitle / Role
                  </label>
                  <input
                    id="ec-role"
                    name="role"
                    type="text"
                    value={slideRole}
                    onChange={(e) => setSlideRole(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ec-order" className="block text-xs font-extrabold uppercase">
                    Display Order
                  </label>
                  <input
                    id="ec-order"
                    name="display_order"
                    type="number"
                    min={0}
                    value={slideOrder}
                    onChange={(e) => setSlideOrder(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ec-status" className="block text-xs font-extrabold uppercase">
                    Status *
                  </label>
                  <select
                    id="ec-status"
                    name="status"
                    value={slideStatus}
                    onChange={(e) =>
                      setSlideStatus(e.target.value as "draft" | "published")
                    }
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ec-file" className="block text-xs font-extrabold uppercase">
                    Replace Poster Image (Optional • Max 5 MB)
                  </label>
                  <input
                    id="ec-file"
                    name="poster_file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="mt-1.5 block w-full rounded-xl fest-border bg-void px-3 py-2 text-xs text-chrome"
                  />
                </div>

                <div>
                  <label htmlFor="ec-url" className="block text-xs font-extrabold uppercase">
                    Poster URL *
                  </label>
                  <input
                    id="ec-url"
                    name="poster_url"
                    type="text"
                    required
                    value={slidePosterUrl}
                    onChange={(e) => setSlidePosterUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm text-chrome"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-chrome/20 pt-4">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleDeleteSlide}
                  className="inline-flex items-center gap-2 rounded-xl fest-border bg-pink px-4 py-2.5 text-xs font-extrabold uppercase text-chrome disabled:opacity-60"
                >
                  {isPending && busyId === editingSlide.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  <span>Delete Slide</span>
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase text-void fest-shadow-sm disabled:opacity-70"
                >
                  {isPending && !busyId ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Feedback Banners */}
      {error && (
        <p
          role="alert"
          className="rounded-xl fest-border bg-pink/20 px-4 py-3 text-xs font-bold text-chrome"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl fest-border bg-lime px-4 py-3 text-xs font-bold text-void"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{success}</span>
        </p>
      )}
    </div>
  );
}
