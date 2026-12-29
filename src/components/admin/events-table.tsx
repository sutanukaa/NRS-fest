"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Eye, EyeOff, Loader2, Search, Trash2 } from "lucide-react";
import type { EventRow, EventStatus } from "@/types/database";
import { deleteEventAction, toggleEventStatusAction } from "@/app/admin/actions";

export function EventsTable({ initialEvents }: { initialEvents: EventRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EventStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = initialEvents.filter((ev) => {
    const matchesSearch =
      ev.title.toLowerCase().includes(search.toLowerCase()) ||
      ev.slug.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || ev.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleToggleStatus = (ev: EventRow) => {
    setErrorMsg(null);
    setBusyId(ev.id);
    const nextStatus: EventStatus = ev.status === "published" ? "draft" : "published";

    startTransition(async () => {
      const res = await toggleEventStatusAction(ev.id, nextStatus);
      setBusyId(null);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Failed to update status.");
      } else {
        router.refresh();
      }
    });
  };

  const handleDelete = (ev: EventRow) => {
    if (!window.confirm(`Delete "${ev.title}" permanently?`)) return;
    setErrorMsg(null);
    setBusyId(ev.id);

    startTransition(async () => {
      const res = await deleteEventAction(ev.id);
      setBusyId(null);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Failed to delete event.");
      } else {
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full rounded-xl fest-border bg-smolder py-2 pl-9 pr-3 text-sm font-medium text-ink"
          />
        </div>

        <div className="flex items-center gap-2">
          {(["all", "published", "draft"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl border-2 border-ink px-3 py-1.5 text-xs font-extrabold uppercase ${
                statusFilter === status ? "bg-ink text-lime" : "bg-smolder text-ink"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl fest-border bg-pink/15 px-4 py-2.5 text-xs font-bold text-ink"
        >
          {errorMsg}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl fest-border bg-smolder p-10 text-center fest-shadow-sm">
          <p className="font-display text-base font-black text-ink">
            No matching events found.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Create a new event or clear your search/filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl fest-border bg-smolder fest-shadow">
          <table className="w-full text-left text-sm">
            <thead className="border-b-[3px] border-ink bg-paper text-xs font-black uppercase tracking-wider text-ink">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Venue</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/15">
              {filtered.map((ev) => {
                const isBusy = isPending && busyId === ev.id;
                return (
                  <tr key={ev.id} className="hover:bg-paper/60">
                    <td className="px-4 py-3">
                      <p className="font-display font-bold text-ink">{ev.title}</p>
                      <p className="text-xs text-ink-muted">/{ev.slug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          ev.category === "academic"
                            ? "bg-cyan text-void"
                            : "bg-pink text-white"
                        }`}
                      >
                        {ev.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          ev.status === "published"
                            ? "bg-lime text-void"
                            : "bg-paper text-ink-muted"
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-ink-soft">
                      {ev.venue || "â€”"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(ev)}
                          title={ev.status === "published" ? "Unpublish" : "Publish"}
                          className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-paper px-2.5 py-1 text-xs font-bold text-ink hover:bg-lime disabled:opacity-60"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : ev.status === "published" ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          <span>{ev.status === "published" ? "Unpublish" : "Publish"}</span>
                        </button>

                        <Link
                          href={`/admin/events/${ev.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-cyan px-2.5 py-1 text-xs font-bold text-void"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(ev)}
                          className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-smolder px-2.5 py-1 text-xs font-bold text-pink hover:bg-pink hover:text-white disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
