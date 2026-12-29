"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Loader2,
  Trash2,
} from "lucide-react";
import type { MediaAssetRow, ScrapbookEntryRow } from "@/types/database";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_MEDIA_FILE_BYTES,
  slugifyTitle,
} from "@/lib/validation/cms";
import {
  createEventAction,
  deleteMediaAssetAction,
  deleteScrapbookEntryAction,
  uploadToScrapbookAction,
} from "@/app/admin/actions";

interface MediaManagerProps {
  assets: MediaAssetRow[];
  scrapbookEntries: ScrapbookEntryRow[];
}

type UploadMode = "scrapbook" | "event";

export function MediaManager({ assets, scrapbookEntries }: MediaManagerProps) {
  const router = useRouter();
  const [mode, setMode] = useState<UploadMode>("scrapbook");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Event quick-create fields
  const [evTitle, setEvTitle] = useState("");
  const [evSlug, setEvSlug] = useState("");
  const [evSlugTouched, setEvSlugTouched] = useState(false);

  const validateFile = (file: File | undefined | null): string | null => {
    if (!file || file.size === 0) return null;
    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      return "Only JPEG, PNG, WebP, and GIF images are allowed.";
    }
    if (file.size > MAX_MEDIA_FILE_BYTES) {
      return "File exceeds the 5 MB size limit.";
    }
    return null;
  };

  const handleScrapbookUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];

    if (!file || file.size === 0) {
      setError("Please select an image file for the scrapbook.");
      return;
    }

    const fileErr = validateFile(file);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    const formData = new FormData(form);
    startTransition(async () => {
      const res = await uploadToScrapbookAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Scrapbook upload failed.");
        return;
      }
      form.reset();
      setSuccessMsg("Uploaded and published to Scrapbook Vault on the homepage!");
      router.refresh();
    });
  };

  const handleEventUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("poster_file") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    const fileErr = validateFile(file);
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
      setEvTitle("");
      setEvSlug("");
      setEvSlugTouched(false);
      setSuccessMsg("Event created and synced! Published events appear on the homepage immediately.");
      router.refresh();
    });
  };

  const handleDeleteScrapbook = (entry: ScrapbookEntryRow) => {
    if (!window.confirm(`Remove "${entry.title}" from Scrapbook?`)) return;
    setError(null);
    setBusyId(entry.id);

    startTransition(async () => {
      const res = await deleteScrapbookEntryAction(entry.id, entry.storage_path);
      setBusyId(null);
      if (!res.ok) {
        setError(res.error ?? "Failed to delete scrapbook entry.");
        return;
      }
      router.refresh();
    });
  };

  const handleDeleteAsset = (asset: MediaAssetRow) => {
    if (!window.confirm(`Delete "${asset.file_name}" from Storage and DB?`)) {
      return;
    }
    setError(null);
    setBusyId(asset.id);

    startTransition(async () => {
      const res = await deleteMediaAssetAction(asset.id, asset.storage_path);
      setBusyId(null);
      if (!res.ok) {
        setError(res.error ?? "Failed to delete asset.");
        return;
      }
      router.refresh();
    });
  };

  const handleCopy = async (asset: MediaAssetRow) => {
    await navigator.clipboard.writeText(asset.public_url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-8">
      {/* Two-Option Streamlined Upload Selector */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setMode("scrapbook");
            setError(null);
            setSuccessMsg(null);
          }}
          className={`flex items-center gap-3 rounded-2xl fest-border p-4 text-left transition-transform hover:-translate-y-0.5 ${
            mode === "scrapbook"
              ? "bg-cyan text-void fest-shadow-sm"
              : "bg-smolder text-chrome"
          }`}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl fest-border bg-void text-cyan">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-black uppercase">
              Upload to Scrapbook
            </p>
            <p className="text-xs font-medium opacity-85">
              Choose 2026 or Older, Academia or Cultural — publishes right to Scrapbook Vault.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("event");
            setError(null);
            setSuccessMsg(null);
          }}
          className={`flex items-center gap-3 rounded-2xl fest-border p-4 text-left transition-transform hover:-translate-y-0.5 ${
            mode === "event"
              ? "bg-lime text-void fest-shadow-sm"
              : "bg-smolder text-chrome"
          }`}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl fest-border bg-void text-lime">
            <CalendarPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-black uppercase">
              Create Event
            </p>
            <p className="text-xs font-medium opacity-85">
              Upload poster image, date, venue & description — shows in Event Lineup.
            </p>
          </div>
        </button>
      </div>

      {/* Mode 1: Upload to Scrapbook */}
      {mode === "scrapbook" && (
        <form
          onSubmit={handleScrapbookUpload}
          className="space-y-5 rounded-2xl fest-border bg-smolder p-6 text-chrome fest-shadow"
        >
          <h2 className="font-display text-lg font-black uppercase text-cyan">
            Upload to Scrapbook
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sb-title" className="block text-xs font-extrabold uppercase">
                Memory Title *
              </label>
              <input
                id="sb-title"
                name="title"
                type="text"
                required
                placeholder="e.g. Inauguration Night / Mediquerium Finals"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome"
              />
            </div>

            <div>
              <label htmlFor="sb-file" className="block text-xs font-extrabold uppercase">
                Photo Image * (JPEG, PNG, WebP, GIF • Max 5 MB)
              </label>
              <input
                id="sb-file"
                name="file"
                type="file"
                required
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="mt-1.5 block w-full rounded-xl fest-border bg-void px-3 py-2 text-xs font-medium text-chrome"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-extrabold uppercase">
                Year *
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl fest-border bg-void px-3.5 py-2.5 text-xs font-bold text-chrome">
                  <input
                    type="radio"
                    name="year_group"
                    value="2026"
                    defaultChecked
                    className="accent-pink"
                  />
                  <span>2026</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl fest-border bg-void px-3.5 py-2.5 text-xs font-bold text-chrome">
                  <input
                    type="radio"
                    name="year_group"
                    value="older"
                    className="accent-pink"
                  />
                  <span>Older</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="sb-cat" className="block text-xs font-extrabold uppercase">
                Section / Category *
              </label>
              <select
                id="sb-cat"
                name="category"
                defaultValue="CULTURAL"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
              >
                <option value="ACADEMIA">ACADEMIA (Mediquerium)</option>
                <option value="CULTURAL">CULTURAL (Ecstacy)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sb-caption" className="block text-xs font-extrabold uppercase">
              Caption
            </label>
            <textarea
              id="sb-caption"
              name="caption"
              rows={2}
              placeholder="Short caption for this memory..."
              className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2 text-sm font-medium text-chrome"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl fest-border bg-cyan px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm disabled:opacity-70"
            >
              {isPending && !busyId ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>Upload & Publish to Scrapbook</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Mode 2: Create Event */}
      {mode === "event" && (
        <form
          onSubmit={handleEventUpload}
          className="space-y-5 rounded-2xl fest-border bg-smolder p-6 text-chrome fest-shadow"
        >
          <h2 className="font-display text-lg font-black uppercase text-lime">
            Create & Publish Event
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ue-title" className="block text-xs font-extrabold uppercase">
                Event Name *
              </label>
              <input
                id="ue-title"
                name="title"
                type="text"
                required
                value={evTitle}
                onChange={(e) => {
                  const val = e.target.value;
                  setEvTitle(val);
                  if (!evSlugTouched) setEvSlug(slugifyTitle(val));
                }}
                placeholder="e.g. Battle of Bands"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome"
              />
            </div>

            <div>
              <label htmlFor="ue-slug" className="block text-xs font-extrabold uppercase">
                Slug *
              </label>
              <input
                id="ue-slug"
                name="slug"
                type="text"
                required
                value={evSlug}
                onChange={(e) => {
                  setEvSlugTouched(true);
                  setEvSlug(e.target.value);
                }}
                placeholder="battle-of-bands"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 font-mono text-sm text-chrome"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ue-cat" className="block text-xs font-extrabold uppercase">
                Category *
              </label>
              <select
                id="ue-cat"
                name="category"
                defaultValue="cultural"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
              >
                <option value="academic">Academic (Mediquerium)</option>
                <option value="cultural">Cultural (Ecstacy)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ue-date" className="block text-xs font-extrabold uppercase">
                Date & Time
              </label>
              <input
                id="ue-date"
                name="event_date"
                type="datetime-local"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome"
              />
            </div>

            <div>
              <label htmlFor="ue-status" className="block text-xs font-extrabold uppercase">
                Visibility *
              </label>
              <select
                id="ue-status"
                name="status"
                defaultValue="published"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome"
              >
                <option value="published">Published (Show on site)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ue-venue" className="block text-xs font-extrabold uppercase">
                Venue
              </label>
              <input
                id="ue-venue"
                name="venue"
                type="text"
                placeholder="e.g. NRSMCH Academic Building"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome"
              />
            </div>

            <div>
              <label htmlFor="ue-poster-file" className="block text-xs font-extrabold uppercase">
                Event Poster Image (Optional • Max 5 MB)
              </label>
              <input
                id="ue-poster-file"
                name="poster_file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="mt-1.5 block w-full rounded-xl fest-border bg-void px-3 py-2 text-xs font-medium text-chrome"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ue-poster-url" className="block text-xs font-extrabold uppercase">
                Or Poster URL (Optional)
              </label>
              <input
                id="ue-poster-url"
                name="poster_url"
                type="text"
                placeholder="https://... (if not uploading a file)"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome"
              />
            </div>

            <div>
              <label htmlFor="ue-reg" className="block text-xs font-extrabold uppercase">
                Registration URL (Optional)
              </label>
              <input
                id="ue-reg"
                name="registration_url"
                type="text"
                placeholder="https://... or #box-office"
                className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ue-desc" className="block text-xs font-extrabold uppercase">
              Description
            </label>
            <textarea
              id="ue-desc"
              name="description"
              rows={3}
              placeholder="Event rules, format, and highlights..."
              className="mt-1.5 w-full rounded-xl fest-border bg-void px-3.5 py-2 text-sm font-medium text-chrome"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm disabled:opacity-70"
            >
              {isPending && !busyId ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Create Event</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl fest-border bg-pink/15 px-4 py-2.5 text-xs font-bold text-chrome"
        >
          {error}
        </p>
      )}

      {successMsg && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl fest-border bg-lime px-4 py-2.5 text-xs font-bold text-void"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </p>
      )}

      {/* Published Scrapbook Entries */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-black uppercase text-chrome">
          Scrapbook Entries ({scrapbookEntries.length})
        </h2>

        {scrapbookEntries.length === 0 ? (
          <p className="rounded-2xl fest-border bg-smolder p-6 text-xs font-medium text-ink-muted">
            No uploaded scrapbook entries yet. Use &ldquo;Upload to Scrapbook&rdquo; above.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {scrapbookEntries.map((entry) => {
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
                      {entry.category} • {entry.year_group === "older" ? "OLDER" : "2026"}
                    </span>
                  </div>

                  <div className="p-3.5">
                    <p className="truncate font-display text-xs font-bold text-chrome">
                      {entry.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] text-ink-muted">
                      {entry.caption || "No caption"}
                    </p>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDeleteScrapbook(entry)}
                      className="mt-3 inline-flex items-center gap-1 rounded-lg border-2 border-chrome bg-void px-2.5 py-1 text-[11px] font-extrabold text-pink hover:bg-pink hover:text-chrome disabled:opacity-60"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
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

      {/* Raw Media Assets Library */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-black uppercase text-chrome">
          Media Storage Library ({assets.length})
        </h2>

        {assets.length === 0 ? (
          <div className="rounded-2xl fest-border bg-smolder p-8 text-center fest-shadow-sm">
            <p className="font-display text-base font-black text-chrome">
              No media assets uploaded yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {assets.map((asset) => {
              const isDeleting = isPending && busyId === asset.id;
              return (
                <div
                  key={asset.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl fest-border bg-smolder fest-shadow-sm"
                >
                  <div className="h-36 border-b-2 border-chrome bg-void">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.public_url}
                      alt={asset.file_name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-3.5">
                    <p className="truncate font-display text-xs font-bold text-chrome">
                      {asset.file_name}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
                      {asset.mime_type} • {(asset.size_bytes / 1024).toFixed(1)} KB
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(asset)}
                        className="inline-flex items-center gap-1 rounded-lg border-2 border-chrome bg-cyan px-2.5 py-1 text-[11px] font-extrabold text-void"
                      >
                        {copiedId === asset.id ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteAsset(asset)}
                        className="inline-flex items-center gap-1 rounded-lg border-2 border-chrome bg-void px-2.5 py-1 text-[11px] font-extrabold text-pink hover:bg-pink hover:text-chrome disabled:opacity-60"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3 w-3" />
                        )}
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
