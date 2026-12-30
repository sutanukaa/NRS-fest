"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Image as ImageIcon, Loader2, Save, Trash2 } from "lucide-react";
import type { EventRow, MediaAssetRow } from "@/types/database";
import { slugifyTitle } from "@/lib/validation/cms";
import {
  createEventAction,
  deleteEventAction,
  updateEventAction,
} from "@/app/admin/actions";

interface EventFormProps {
  event?: EventRow;
  mediaAssets: MediaAssetRow[];
}

export function EventForm({ event, mediaAssets }: EventFormProps) {
  const router = useRouter();
  const isEditing = Boolean(event);

  const [title, setTitle] = useState(event?.title ?? "");
  const [slug, setSlug] = useState(event?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(event));
  const [description, setDescription] = useState(event?.description ?? "");
  const [category, setCategory] = useState<
    "on_stage" | "off_stage" | "shows" | "academic" | "cultural"
  >(event?.category ?? "on_stage");
  const [eventDate, setEventDate] = useState(
    event?.event_date ? event.event_date.slice(0, 16) : ""
  );
  const [venue, setVenue] = useState(event?.venue ?? "");
  const [posterUrl, setPosterUrl] = useState(event?.poster_url ?? "");
  const [registrationUrl, setRegistrationUrl] = useState(
    event?.registration_url ?? ""
  );
  const [status, setStatus] = useState<"draft" | "published">(
    event?.status ?? "draft"
  );

  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugifyTitle(val));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSavedMessage(null);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = event
        ? await updateEventAction(event.id, formData)
        : await createEventAction(formData);

      if (!res.ok) {
        setError(res.error ?? "Failed to save event.");
        return;
      }

      if (!event && res.data && typeof res.data === "object" && "id" in res.data) {
        router.push(`/admin/events/${(res.data as { id: string }).id}`);
        router.refresh();
      } else {
        setSavedMessage("Event saved to Supabase.");
        router.refresh();
      }
    });
  };

  const handleDelete = () => {
    if (!event) return;
    if (!window.confirm(`Delete "${event.title}" permanently?`)) return;

    startTransition(async () => {
      const res = await deleteEventAction(event.id);
      if (!res.ok) {
        setError(res.error ?? "Failed to delete event.");
        return;
      }
      router.push("/admin/events");
      router.refresh();
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl fest-border bg-smolder p-6 fest-shadow"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-title" className="block text-xs font-extrabold uppercase text-ink">
            Title *
          </label>
          <input
            id="ev-title"
            name="title"
            type="text"
            required
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink"
          />
        </div>

        <div>
          <label htmlFor="ev-slug" className="block text-xs font-extrabold uppercase text-ink">
            Slug *
          </label>
          <input
            id="ev-slug"
            name="slug"
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="e.g. flagship-quiz-2026"
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 font-mono text-sm text-ink"
          />
        </div>
      </div>

      <div>
        <label htmlFor="ev-desc" className="block text-xs font-extrabold uppercase text-ink">
          Description
        </label>
        <textarea
          id="ev-desc"
          name="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="ev-category" className="block text-xs font-extrabold uppercase text-ink">
            Category *
          </label>
          <select
            id="ev-category"
            name="category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as "on_stage" | "off_stage" | "shows")
            }
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-bold text-ink"
          >
            <option value="on_stage">On Stage</option>
            <option value="off_stage">Off Stage</option>
            <option value="shows">Shows</option>
          </select>
        </div>

        <div>
          <label htmlFor="ev-date" className="block text-xs font-extrabold uppercase text-ink">
            Event Date & Time
          </label>
          <input
            id="ev-date"
            name="event_date"
            type="datetime-local"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink"
          />
        </div>

        <div>
          <label htmlFor="ev-status" className="block text-xs font-extrabold uppercase text-ink">
            Status *
          </label>
          <select
            id="ev-status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-bold text-ink"
          >
            <option value="draft">Draft (Hidden from public)</option>
            <option value="published">Published (Public)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-venue" className="block text-xs font-extrabold uppercase text-ink">
            Venue
          </label>
          <input
            id="ev-venue"
            name="venue"
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="e.g. Main Auditorium"
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink"
          />
        </div>

        <div>
          <label htmlFor="ev-reg" className="block text-xs font-extrabold uppercase text-ink">
            Registration URL
          </label>
          <input
            id="ev-reg"
            name="registration_url"
            type="text"
            value={registrationUrl}
            onChange={(e) => setRegistrationUrl(e.target.value)}
            placeholder="https://... or #box-office"
            className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink"
          />
        </div>
      </div>

      {/* Poster URL + Media Picker */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="ev-poster" className="block text-xs font-extrabold uppercase text-ink">
            Poster URL
          </label>
          <button
            type="button"
            onClick={() => setShowMediaPicker((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-cyan px-2.5 py-1 text-[11px] font-extrabold uppercase text-void"
          >
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showMediaPicker ? "Hide Media Picker" : "Choose from Media"}</span>
          </button>
        </div>

        <input
          id="ev-poster"
          name="poster_url"
          type="text"
          value={posterUrl}
          onChange={(e) => setPosterUrl(e.target.value)}
          placeholder="Select from Media Manager or paste image URL"
          className="mt-1.5 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink"
        />

        {showMediaPicker && (
          <div className="mt-3 rounded-xl border-2 border-dashed border-ink bg-paper p-3">
            {mediaAssets.length === 0 ? (
              <p className="text-xs font-medium text-ink-muted">
                No uploaded media assets yet. Upload images in the Media tab first.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {mediaAssets.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      setPosterUrl(asset.public_url);
                      setShowMediaPicker(false);
                    }}
                    className="overflow-hidden rounded-xl border-2 border-ink bg-smolder p-1.5 text-left hover:bg-lime"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.public_url}
                      alt={asset.file_name}
                      className="h-20 w-full rounded-lg object-cover"
                    />
                    <p className="mt-1 truncate text-[10px] font-bold text-ink">
                      {asset.file_name}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl fest-border bg-pink/15 px-4 py-2.5 text-xs font-bold text-ink"
        >
          {error}
        </p>
      )}

      {savedMessage && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl fest-border bg-lime/60 px-4 py-2.5 text-xs font-bold text-void"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{savedMessage}</span>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-5">
        {isEditing ? (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-smolder px-4 py-2.5 text-xs font-extrabold uppercase text-pink hover:bg-pink hover:text-white disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete Event</span>
          </button>
        ) : (
          <div />
        )}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-6 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm disabled:opacity-70"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isEditing ? "Save Changes" : "Create Event"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
