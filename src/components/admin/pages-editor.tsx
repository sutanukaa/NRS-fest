"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { saveFestivalContentAction } from "@/app/admin/actions";

export interface SectionItem {
  key: string;
  label: string;
  description: string;
  initialContent: Record<string, unknown>;
  updatedAt?: string;
}

export function PagesEditor({ sections }: { sections: SectionItem[] }) {
  const router = useRouter();
  const [activeKey, setActiveKey] = useState(sections[0]?.key ?? "hero");
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const sec of sections) {
      map[sec.key] = JSON.stringify(sec.initialContent, null, 2);
    }
    return map;
  });
  const [error, setError] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentSection = sections.find((s) => s.key === activeKey) ?? sections[0];
  const currentJson = drafts[activeKey] ?? "{}";

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedKey(null);

    startTransition(async () => {
      const res = await saveFestivalContentAction(activeKey, currentJson);
      if (!res.ok) {
        setError(res.error ?? "Failed to save section.");
        return;
      }
      setSavedKey(activeKey);
      router.refresh();
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Section Selector */}
      <div className="space-y-2 lg:col-span-4">
        {sections.map((sec) => {
          const isActive = sec.key === activeKey;
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => {
                setActiveKey(sec.key);
                setError(null);
                setSavedKey(null);
              }}
              className={`w-full rounded-2xl fest-border p-4 text-left transition-colors ${
                isActive ? "bg-lime text-void fest-shadow-sm" : "bg-smolder text-ink hover:bg-paper"
              }`}
            >
              <p className="font-display text-sm font-black uppercase">{sec.label}</p>
              <p className="mt-1 text-xs font-medium text-ink-soft">{sec.description}</p>
              <p className="mt-1.5 font-mono text-[10px] text-ink-muted">
                key: {sec.key} {sec.updatedAt ? "â€¢ saved in DB" : "â€¢ using default"}
              </p>
            </button>
          );
        })}
      </div>

      {/* JSON Section Editor */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl fest-border bg-smolder p-6 fest-shadow lg:col-span-8"
      >
        <div>
          <h2 className="font-display text-xl font-black uppercase text-ink">
            {currentSection?.label}
          </h2>
          <p className="mt-1 text-xs font-medium text-ink-muted">
            Edit structured JSONB content stored in <code className="font-mono">festival_content</code>.
          </p>
        </div>

        <textarea
          aria-label={`${currentSection?.label} JSON content`}
          rows={18}
          value={currentJson}
          onChange={(e) =>
            setDrafts((prev) => ({ ...prev, [activeKey]: e.target.value }))
          }
          className="w-full rounded-xl fest-border bg-paper p-4 font-mono text-xs leading-relaxed text-ink"
        />

        {error && (
          <p
            role="alert"
            className="rounded-xl fest-border bg-pink/15 px-4 py-2.5 text-xs font-bold text-ink"
          >
            {error}
          </p>
        )}

        {savedKey === activeKey && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-xl fest-border bg-lime/60 px-4 py-2.5 text-xs font-bold text-void"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Section &ldquo;{activeKey}&rdquo; persisted to Supabase.</span>
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-xl fest-border bg-cyan px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm disabled:opacity-70"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Section</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
