"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Camera, Film, Play, X } from "lucide-react";
import type { ScrapbookEntry } from "@/types/festival";
import { Reveal } from "@/components/ui/reveal";
import { StickerBadge } from "@/components/ui/fest-primitives";
import { TiltSurface } from "@/components/ui/tilt-surface";

interface ScrapbookSectionProps {
  pillLabel: string;
  headline: string;
  description: string;
  editions: string[];
  entries: ScrapbookEntry[];
}

const TAPE_BG: Record<ScrapbookEntry["tapeColor"], string> = {
  lime: "bg-lime",
  cyan: "bg-cyan",
  pink: "bg-pink",
  orange: "bg-orange",
};

const FRAME_GRADIENT: Record<ScrapbookEntry["artworkTheme"], string> = {
  ink: "from-[#11111A] via-[#261B2E] to-[#FF6B00]/35",
  cyan: "from-[#0D2C3A] via-[#134254] to-[#00E5FF]/35",
  orange: "from-[#351B0B] via-[#572B10] to-[#FF6B00]/45",
  pink: "from-[#330F25] via-[#56173E] to-[#FF1F7A]/45",
  lime: "from-[#1A2610] via-[#2E4218] to-[#D2FF00]/45",
};

export function ScrapbookSection({
  pillLabel,
  headline,
  description,
  editions,
  entries,
}: ScrapbookSectionProps) {
  const [activeEdition, setActiveEdition] = useState<string>(editions[0] ?? "ACADEMIA");
  const [activeYear, setActiveYear] = useState<"ALL" | "2026" | "older">("ALL");
  const [selectedMemory, setSelectedMemory] = useState<ScrapbookEntry | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const visibleEntries = entries.filter((entry) => {
    const matchesEdition = entry.edition === activeEdition;
    const entryYear = entry.yearGroup ?? "2026";
    const matchesYear = activeYear === "ALL" || entryYear === activeYear;
    return matchesEdition && matchesYear;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedMemory(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (selectedMemory) {
      closeBtnRef.current?.focus();
    }
  }, [selectedMemory]);

  return (
    <section
      id="scrapbook-vault"
      className="border-t-[3px] border-ink bg-dots-blush py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <Reveal className="mx-auto max-w-2xl text-center">
          <StickerBadge variant="pink" tilt="left">
            <span>{pillLabel}</span>
          </StickerBadge>

          <h2 className="mt-5 font-display text-3xl font-black uppercase leading-none tracking-tight text-ink sm:text-5xl">
            {headline}
          </h2>

          <p className="mt-4 text-sm font-medium leading-relaxed text-ink-soft sm:text-base">
            {description}
          </p>

          {/* Edition Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter scrapbook memories by edition"
            className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
          >
            {editions.map((ed) => {
              const isActive = activeEdition === ed;
              return (
                <button
                  key={ed}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveEdition(ed)}
                  className={`relative rounded-full fest-border px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-transform hover:-translate-y-0.5 active:translate-y-0 ${
                    isActive ? "text-void fest-shadow-sm" : "bg-void text-chrome"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="scrapbook-filter-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-lime"
                    />
                  )}
                  <span className="relative z-10">{ed}</span>
                </button>
              );
            })}
          </div>
          {/* Year Filter Pills (2026 / Older) */}
          <div
            role="tablist"
            aria-label="Filter scrapbook memories by year"
            className="mt-3 flex flex-wrap items-center justify-center gap-2"
          >
            {(
              [
                { id: "ALL", label: "ALL YEARS" },
                { id: "2026", label: "2026" },
                { id: "older", label: "OLDER" },
              ] as const
            ).map((yr) => {
              const isYearActive = activeYear === yr.id;
              return (
                <button
                  key={yr.id}
                  type="button"
                  role="tab"
                  aria-selected={isYearActive}
                  onClick={() => setActiveYear(yr.id)}
                  className={`rounded-full border-2 border-chrome px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider transition-colors ${
                    isYearActive
                      ? "bg-cyan text-void"
                      : "bg-smolder text-chrome hover:bg-void"
                  }`}
                >
                  {yr.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Polaroid Cards Grid */}
        {visibleEntries.length === 0 ? (
          <div className="mx-auto mt-12 max-w-md rounded-2xl fest-border bg-void p-8 text-center fest-shadow-sm">
            <p className="font-display text-base font-black text-chrome">
              No memories in this filter yet.
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Switch year or category, or upload photos from the Admin CMS.
            </p>
          </div>
        ) : (
        <motion.div
          layout={!prefersReducedMotion}
          className={`mt-12 grid gap-7 ${
            visibleEntries.length === 1
              ? "mx-auto max-w-md grid-cols-1"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          <AnimatePresence mode="popLayout">
            {visibleEntries.map((entry, idx) => {
              const scatterVectors = [
                { x: -34, y: -14, rotate: -7 },
                { x: 0, y: 34, rotate: 5 },
                { x: 34, y: -12, rotate: 6 },
                { x: -28, y: 26, rotate: -5 },
                { x: 12, y: 32, rotate: 4 },
                { x: 30, y: 20, rotate: -6 },
              ];
              const scatter = scatterVectors[idx % scatterVectors.length];

              return (
              <motion.div
                key={entry.id}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        opacity: 0,
                        x: scatter.x,
                        y: scatter.y,
                        rotate: scatter.rotate,
                        scale: 0.9,
                      }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.18 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.93 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 22,
                  delay: (idx % 3) * 0.07,
                }}
              >
                <TiltSurface maxTilt={3.5} className="h-full">
                <motion.button
                  type="button"
                  data-cursor="pointer"
                  whileHover={prefersReducedMotion ? undefined : { y: -6, rotate: 0 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  onClick={() => setSelectedMemory(entry)}
                  className={`group relative flex h-full w-full flex-col rounded-[20px] fest-border bg-void p-4 text-left fest-shadow transition-shadow duration-200 hover:shadow-[7px_7px_0px_var(--wing-cryo)] ${
                    idx % 2 === 0 ? "-rotate-1" : "rotate-1"
                  }`}
                >
                  {/* Top Masking Tape */}
                  <span
                    aria-hidden="true"
                    className={`absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 rounded-sm fest-border transition-transform duration-200 group-hover:scale-105 ${TAPE_BG[entry.tapeColor]}`}
                  />

                  {/* Memory Photo Frame */}
                  <div className="relative mt-2 h-44 w-full overflow-hidden rounded-xl fest-border">
                    {entry.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={entry.imageUrl}
                        alt={entry.title}
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full items-center justify-center bg-gradient-to-br p-3 transition-transform duration-300 ease-out group-hover:scale-105 ${FRAME_GRADIENT[entry.artworkTheme]}`}
                      >
                        {entry.isVideo ? (
                          <div className="flex h-14 w-14 items-center justify-center rounded-full fest-border bg-pink text-white fest-shadow-sm transition-transform duration-200 group-hover:scale-110">
                            <Play className="h-6 w-6 fill-white" aria-hidden="true" />
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 text-white/80 transition-transform duration-200 group-hover:scale-105">
                            <Camera className="h-8 w-8" aria-hidden="true" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">
                              Archive Frame (Demo)
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md fest-border bg-void px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-lime">
                      {entry.tag}
                    </span>

                    {entry.badgeText && (
                      <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md fest-border bg-lime px-2 py-0.5 text-[10px] font-black uppercase text-void">
                        {entry.badgeText}
                      </span>
                    )}
                  </div>

                  {/* Caption */}
                  <div className="mt-4 flex-1">
                    <h3 className="font-display text-base font-black leading-snug text-ink">
                      {entry.title}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-ink-muted">
                      {entry.caption}
                    </p>
                  </div>
                </motion.button>
                </TiltSurface>
              </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
        )}
      </div>

      {/* Memory Detail Lightbox */}
      <AnimatePresence>
        {selectedMemory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-xs"
            onClick={() => setSelectedMemory(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="memory-modal-title"
              initial={prefersReducedMotion ? false : { scale: 0.94, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-[22px] fest-border bg-smolder p-6 text-chrome fest-shadow-lg"
            >
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setSelectedMemory(null)}
                aria-label="Close memory preview"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl fest-border bg-void text-chrome transition-colors hover:bg-pink hover:text-chrome active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="inline-block rounded-full fest-border bg-lime px-3 py-0.5 text-[11px] font-black uppercase text-void">
                {selectedMemory.tag}
              </span>

              {selectedMemory.imageUrl ? (
                <div className="mt-4 overflow-hidden rounded-2xl fest-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedMemory.imageUrl}
                    alt={selectedMemory.title}
                    className="h-56 w-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className={`mt-4 flex h-52 items-center justify-center rounded-2xl fest-border bg-gradient-to-br ${FRAME_GRADIENT[selectedMemory.artworkTheme]}`}
                >
                  <div className="flex flex-col items-center gap-2 text-white">
                    {selectedMemory.isVideo ? (
                      <Film className="h-10 w-10 text-lime" aria-hidden="true" />
                    ) : (
                      <Camera className="h-10 w-10 text-cyan" aria-hidden="true" />
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Placeholder Media Asset
                    </span>
                  </div>
                </div>
              )}

              <h3 id="memory-modal-title" className="mt-4 font-display text-xl font-black text-ink">
                {selectedMemory.title}
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink-soft">
                {selectedMemory.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
