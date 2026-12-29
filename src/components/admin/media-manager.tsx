"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, Trash2, Upload } from "lucide-react";
import type { MediaAssetRow } from "@/types/database";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_MEDIA_FILE_BYTES,
} from "@/lib/validation/cms";
import {
  deleteMediaAssetAction,
  uploadMediaAssetAction,
} from "@/app/admin/actions";

export function MediaManager({ assets }: { assets: MediaAssetRow[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];

    if (!file) {
      setError("Please select an image file.");
      return;
    }

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      setError("Only JPEG, PNG, WebP, and GIF images are allowed.");
      return;
    }

    if (file.size > MAX_MEDIA_FILE_BYTES) {
      setError("File exceeds the 5 MB size limit.");
      return;
    }

    const formData = new FormData(form);
    startTransition(async () => {
      const res = await uploadMediaAssetAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Upload failed.");
        return;
      }
      form.reset();
      router.refresh();
    });
  };

  const handleDelete = (asset: MediaAssetRow) => {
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
    <div className="space-y-6">
      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="flex flex-wrap items-end justify-between gap-4 rounded-2xl fest-border bg-smolder p-5 fest-shadow"
      >
        <div className="flex-1 min-w-[220px]">
          <label
            htmlFor="media-file"
            className="block text-xs font-extrabold uppercase text-ink"
          >
            Upload Image to <code className="font-mono">festival-media</code> (Max 5 MB)
          </label>
          <input
            id="media-file"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="mt-2 block w-full rounded-xl fest-border bg-paper px-3 py-2 text-xs font-medium text-ink"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm disabled:opacity-70"
        >
          {isPending && !busyId ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Upload Image</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="rounded-xl fest-border bg-pink/15 px-4 py-2.5 text-xs font-bold text-ink"
        >
          {error}
        </p>
      )}

      {/* Assets Grid */}
      {assets.length === 0 ? (
        <div className="rounded-2xl fest-border bg-smolder p-10 text-center fest-shadow-sm">
          <p className="font-display text-base font-black text-ink">
            No media assets uploaded yet.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Upload JPEG, PNG, WebP, or GIF images above to use them as event posters.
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
                <div className="h-40 border-b-2 border-ink bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.public_url}
                    alt={asset.file_name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="p-3.5">
                  <p className="truncate font-display text-xs font-bold text-ink">
                    {asset.file_name}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
                    {asset.mime_type} â€¢ {(asset.size_bytes / 1024).toFixed(1)} KB
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(asset)}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-cyan px-2.5 py-1 text-[11px] font-extrabold text-void"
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
                      onClick={() => handleDelete(asset)}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-smolder px-2.5 py-1 text-[11px] font-extrabold text-pink hover:bg-pink hover:text-white disabled:opacity-60"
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
  );
}
