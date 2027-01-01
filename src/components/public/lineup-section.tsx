"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Calendar,
  Compass,
  Flame,
  MapPin,
  Microscope,
  Music,
  Scissors,
  Search,
  Shirt,
  Star,
  Users,
  X,
} from "lucide-react";
import type { FestivalEvent, WingId } from "@/types/festival";
import type { DataSourceStatus } from "@/lib/public/festival-data";
import { Reveal } from "@/components/ui/reveal";
import { StickerBadge } from "@/components/ui/fest-primitives";
import { TiltSurface } from "@/components/ui/tilt-surface";

type FilterValue = "all" | WingId;

interface LineupSectionProps {
  pillLabel: string;
  headline: string;
  events: FestivalEvent[];
  eventsStatus?: DataSourceStatus;
  activeFilter: FilterValue;
  onFilterChange: (filter: FilterValue) => void;
}

const POSTER_THEMES: Record<FestivalEvent["artworkTheme"], string> = {
  cyan: "from-[#0E2A38] via-[#133A4D] to-[#00E5FF]/40",
  pink: "from-[#2D1024] via-[#4B1438] to-[#FF1F7A]/40",
  lime: "from-[#1A2611] via-[#273814] to-[#D2FF00]/40",
  orange: "from-[#2E190C] via-[#4A2610] to-[#FF6B00]/40",
  violet: "from-[#1D1536] via-[#2F2157] to-[#7C3AED]/40",
};

const CTA_COLOR_CLASSES: Record<FestivalEvent["ctaColor"], string> = {
  cyan: "bg-cyan text-void",
  lime: "bg-lime text-void",
  pink: "bg-pink text-chrome",
  orange: "bg-orange text-void",
};

function EventIcon({
  name,
  className = "h-5 w-5",
}: {
  name: FestivalEvent["iconName"];
  className?: string;
}) {
  switch (name) {
    case "brain":
      return <Brain className={className} aria-hidden="true" />;
    case "scissors":
      return <Scissors className={className} aria-hidden="true" />;
    case "microscope":
      return <Microscope className={className} aria-hidden="true" />;
    case "compass":
      return <Compass className={className} aria-hidden="true" />;
    case "music":
      return <Music className={className} aria-hidden="true" />;
    case "shirt":
      return <Shirt className={className} aria-hidden="true" />;
    case "flame":
      return <Flame className={className} aria-hidden="true" />;
    default:
      return <Star className={className} aria-hidden="true" />;
  }
}

export function LineupSection({
  pillLabel,
  headline,
  events,
  eventsStatus = "live",
  activeFilter,
  onFilterChange,
}: LineupSectionProps) {
  const [selectedEvent, setSelectedEvent] = useState<FestivalEvent | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const publishedEvents = events.filter((ev) => ev.status === "published");
  const onStageCount = publishedEvents.filter((ev) => ev.wing === "on_stage").length;
  const offStageCount = publishedEvents.filter((ev) => ev.wing === "off_stage").length;
  const showsCount = publishedEvents.filter((ev) => ev.wing === "shows").length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredEvents = publishedEvents.filter((ev) => {
    const matchesCategory = activeFilter === "all" || ev.wing === activeFilter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      ev.title.toLowerCase().includes(normalizedQuery) ||
      ev.shortDescription.toLowerCase().includes(normalizedQuery) ||
      ev.venue.toLowerCase().includes(normalizedQuery) ||
      ev.wingLabel.toLowerCase().includes(normalizedQuery)
    );
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedEvent(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      closeButtonRef.current?.focus();
    }
  }, [selectedEvent]);

  return (
    <section id="event-lineup" className="bg-dots-paper py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Bar */}
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <StickerBadge variant="orange">
              <span>{pillLabel}</span>
            </StickerBadge>
            <h2 className="mt-4 font-display text-3xl font-black uppercase leading-none tracking-tight text-ink sm:text-5xl">
              {headline}
            </h2>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            <div className="relative w-full sm:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events, venues..."
                aria-label="Search events"
                className="w-full rounded-xl fest-border bg-smolder py-2.5 pl-10 pr-4 text-xs font-bold text-chrome placeholder:text-ink-muted fest-shadow-sm focus:bg-void"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter events by category"
              className="flex flex-wrap items-center gap-2.5"
            >
              {[
                { id: "all" as const, label: `ALL EVENTS (${publishedEvents.length})` },
                { id: "on_stage" as const, label: `ON STAGE (${onStageCount})` },
                { id: "off_stage" as const, label: `OFF STAGE (${offStageCount})` },
                { id: "shows" as const, label: `SHOWS (${showsCount})` },
              ].map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onFilterChange(tab.id)}
                    className={`relative rounded-xl fest-border px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider fest-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 ${
                      isActive ? "text-void" : "bg-smolder text-chrome"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="lineup-filter-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-[9px] bg-lime"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Event Poster Grid */}
        {eventsStatus === "error" && (
          <p className="mt-6 rounded-xl fest-border bg-orange/25 px-4 py-2.5 text-xs font-bold text-ink">
            Could not reach live events database; showing fallback schedule.
          </p>
        )}

        {filteredEvents.length === 0 ? (
          <div className="mt-10 rounded-2xl fest-border bg-smolder p-10 text-center fest-shadow">
            <p className="font-display text-lg font-bold text-ink">
              {eventsStatus === "empty"
                ? "No published events yet."
                : "No published events in this track yet."}
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              {eventsStatus === "empty"
                ? "Publish events in the Admin CMS to display them here."
                : "Switch filters or check back once organisers publish more events."}
            </p>
          </div>
        ) : (
          <motion.div
            layout={!prefersReducedMotion}
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredEvents.map((ev, idx) => {
                const tiltAngles = [-3, 2.4, -2.2, 2.8];
                const initialTilt = tiltAngles[idx % tiltAngles.length];

                return (
                <TiltSurface key={ev.id} maxTilt={4} className="h-full">
                <motion.article
                  data-cursor="pointer"
                  layout={!prefersReducedMotion}
                  variants={{
                    hidden: prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 26, scale: 0.92, rotate: initialTilt },
                    visible: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      rotate: 0,
                      transition: {
                        type: "spring",
                        stiffness: 290,
                        damping: 24,
                        delay: (idx % 4) * 0.06,
                      },
                    },
                  }}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.05 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  whileHover={prefersReducedMotion ? undefined : { y: -6, rotate: idx % 2 === 0 ? -0.6 : 0.6 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  className="group flex h-full flex-col overflow-hidden rounded-[22px] fest-border bg-smolder fest-shadow transition-shadow duration-200 hover:shadow-[8px_8px_0px_var(--wing-cryo)]"
                >
                  {/* Poster Visual Header with clip-path wipe + hover zoom */}
                  <motion.div
                    variants={{
                      hidden: prefersReducedMotion
                        ? { clipPath: "inset(0% 0% 0% 0%)" }
                        : { clipPath: "inset(100% 0% 0% 0%)" },
                      visible: {
                        clipPath: "inset(0% 0% 0% 0%)",
                        transition: {
                          duration: 0.45,
                          delay: 0.06 + (idx % 4) * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      },
                    }}
                    className="relative h-64 overflow-hidden border-b-[3px] border-ink bg-void"
                  >
                    {ev.posterUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={ev.posterUrl}
                        alt={ev.title}
                        className="h-full w-full object-contain p-1 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className={`h-full w-full bg-gradient-to-br p-3.5 transition-transform duration-300 ease-out group-hover:scale-105 ${POSTER_THEMES[ev.artworkTheme]}`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-6 -right-6 flex h-32 w-32 items-center justify-center rounded-full border-2 border-dashed border-white/25 bg-white/5 text-white/20 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                        >
                          <EventIcon name={ev.iconName} className="h-14 w-14" />
                        </div>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-10 flex items-start justify-between">
                      <span
                        className={`rounded-full fest-border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                          ev.wing === "off_stage"
                            ? "bg-cyan text-void"
                            : ev.wing === "shows"
                            ? "bg-lime text-void"
                            : "bg-pink text-chrome"
                        }`}
                      >
                        {ev.wingLabel}
                      </span>

                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl fest-border bg-void text-lime fest-shadow-sm transition-transform duration-200 group-hover:rotate-6">
                        <EventIcon name={ev.iconName} className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="pointer-events-none absolute bottom-3 left-3.5 z-10">
                      <span className="inline-block rounded-lg fest-border bg-void px-2.5 py-1 text-[11px] font-bold text-lime">
                        {ev.dateTime}
                      </span>
                    </div>
                  </motion.div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-lg font-black leading-snug text-chrome">
                        {ev.title}
                      </h3>
                      <p className="mt-2 text-xs font-medium leading-relaxed text-ink-muted">
                        {ev.shortDescription}
                      </p>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-2 border-t-2 border-dashed border-chrome/20 pt-3 text-[11px] font-bold text-chrome">
                        <span className="truncate rounded-md bg-lime px-2 py-0.5 text-void">
                          {ev.venue}
                        </span>
                        <span className="shrink-0 text-ink-muted">{ev.teamSize}</span>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedEvent(ev)}
                        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl fest-border px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider fest-shadow-sm ${CTA_COLOR_CLASSES[ev.ctaColor]}`}
                      >
                        <span>POSTER DETAILS</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </motion.button>
                    </div>
                  </div>
                </motion.article>
                </TiltSurface>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Accessible Event Detail Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-xs"
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="event-modal-title"
              initial={prefersReducedMotion ? false : { scale: 0.94, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] fest-border bg-smolder p-6 text-chrome fest-shadow-lg sm:p-7"
            >
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close event details"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl fest-border bg-void text-chrome fest-shadow-sm transition-colors hover:bg-pink hover:text-chrome active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span
                  className={`rounded-full fest-border px-3 py-0.5 text-xs font-black uppercase ${
                    selectedEvent.wing === "off_stage"
                      ? "bg-cyan text-void"
                      : selectedEvent.wing === "shows"
                      ? "bg-lime text-void"
                      : "bg-pink text-chrome"
                  }`}
                >
                  {selectedEvent.wingLabel}
                </span>
                {selectedEvent.prizeNote && (
                  <span className="rounded-full fest-border bg-lime px-3 py-0.5 text-xs font-black uppercase text-void">
                    {selectedEvent.prizeNote}
                  </span>
                )}
              </div>

              <h3
                id="event-modal-title"
                className="mt-4 font-display text-2xl font-black leading-tight text-chrome"
              >
                {selectedEvent.title}
              </h3>

              {selectedEvent.posterUrl && (
                <div className="mt-4 overflow-hidden rounded-2xl fest-border bg-void">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedEvent.posterUrl}
                    alt={selectedEvent.title}
                    className="max-h-[65vh] w-full object-contain"
                  />
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl fest-border bg-void p-3.5 text-xs font-bold text-chrome sm:grid-cols-3">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-pink" aria-hidden="true" />
                  <span>{selectedEvent.dateTime}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-cyan" aria-hidden="true" />
                  <span>{selectedEvent.venue}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-orange" aria-hidden="true" />
                  <span>{selectedEvent.teamSize}</span>
                </div>
              </div>

              <p className="mt-4 text-sm font-medium leading-relaxed text-ink-soft">
                {selectedEvent.fullDescription}
              </p>

              {selectedEvent.rules.length > 0 && (
                <div className="mt-5">
                  <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-ink">
                    Rules & Guidelines
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {selectedEvent.rules.map((rule) => (
                      <li
                        key={rule}
                        className="flex items-start gap-2 text-xs font-medium text-ink-soft"
                      >
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-pink" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-xl fest-border bg-void px-4 py-2.5 text-xs font-extrabold uppercase text-chrome transition-colors hover:bg-violet active:scale-95"
                >
                  Close
                </button>
                {selectedEvent.registrationUrl &&
                selectedEvent.registrationUrl.startsWith("http") ? (
                  <a
                    href={selectedEvent.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setSelectedEvent(null)}
                    className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase text-void fest-shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95"
                  >
                    <span>Register</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href={selectedEvent.registrationUrl || "#box-office"}
                    onClick={() => setSelectedEvent(null)}
                    className="inline-flex items-center gap-2 rounded-xl fest-border bg-lime px-5 py-2.5 font-display text-xs font-extrabold uppercase text-void fest-shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95"
                  >
                    <span>Go to Box Office</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
