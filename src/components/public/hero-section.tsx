"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Music2,
  Play,
  Sparkles,
  Ticket,
  Zap,
} from "lucide-react";
import type { HeroContent } from "@/types/festival";
import { SparkleStar } from "@/components/ui/reveal";
import { StickerBadge } from "@/components/ui/fest-primitives";
import { Magnetic } from "@/components/ui/magnetic";
import { CountdownTimer } from "@/components/public/countdown-timer";

interface HeroSectionProps {
  hero: HeroContent;
}

export function HeroSection({ hero }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const slides = hero.artistSlides && hero.artistSlides.length > 0
    ? hero.artistSlides
    : [
        {
          id: "art-default",
          name: "Invited Artist Lineup",
          role: "Posters Coming Soon",
          dayLabel: "JAN 7–11 • NRSMCH",
        },
      ];

  const [slideIdx, setSlideIdx] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || isCarouselPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isCarouselPaused, slides.length]);

  const currentSlide = slides[slideIdx % slides.length];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Layered scroll-linked parallax & gradual exit transition
  const bgStarY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const fgWaveY = useTransform(scrollYProgress, [0, 1], [0, -68]);
  const artworkY = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75, 1], [1, 0.9, 0.45]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-dots-paper py-10 sm:py-14 lg:py-20"
    >
      {/* Decorative left sparkle with scroll parallax */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgStarY }}
        className="pointer-events-none absolute left-4 top-8 hidden md:block lg:left-10"
      >
        <SparkleStar color="var(--pink)" size={40} />
      </motion.div>

      {/* Decorative right cyan circle with foreground scroll parallax */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: fgWaveY }}
        className="pointer-events-none absolute bottom-10 right-6 hidden h-12 w-12 items-center justify-center rounded-full fest-border bg-cyan fest-shadow-sm xl:flex"
      >
        <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
          <path
            d="M2 7C4.5 2 7.5 2 10 7C12.5 12 15.5 12 18 7C19.5 4 21 3 22 3"
            stroke="#11111A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      <motion.div
        style={prefersReducedMotion ? undefined : { opacity: contentOpacity, y: contentY }}
        className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8"
      >
        {/* Left Content Column */}
        <div className="lg:col-span-7">
          {/* Date & Location Badges */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-3"
          >
            <StickerBadge variant="ink">
              <Zap className="h-3.5 w-3.5 text-lime" aria-hidden="true" />
              <span>{hero.dateLocationBadge}</span>
            </StickerBadge>
            {hero.secondaryBadge && (
              <StickerBadge variant="orange" tilt="left">
                <span>{hero.secondaryBadge}</span>
              </StickerBadge>
            )}
          </motion.div>

          {/* Line-by-line Clipping Mask Headline Reveal */}
          <h1 className="mt-6 font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-ink sm:text-6xl xl:text-[64px]">
            <span className="block overflow-hidden py-0.5">
              <motion.span
                className="block"
                initial={prefersReducedMotion ? false : { y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.52, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                {hero.headlineLines[0]}
              </motion.span>
            </span>

            <span className="block overflow-hidden py-1.5">
              <motion.span
                className="inline-block -rotate-1 rounded-2xl fest-border bg-pink px-4 py-1.5 text-white fest-shadow"
                initial={prefersReducedMotion ? false : { y: "115%", rotate: -4 }}
                animate={{ y: "0%", rotate: -1 }}
                transition={{ duration: 0.56, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                {hero.headlineLines[1]}
              </motion.span>
            </span>

            <span className="block overflow-hidden py-0.5">
              <motion.span
                className="block"
                initial={prefersReducedMotion ? false : { y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.52, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {hero.headlineLines[2]}
              </motion.span>
            </span>
          </h1>

          {/* Handwritten Presenter */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-script text-2xl font-bold text-cyan sm:text-3xl"
          >
            {hero.presenterLine}
          </motion.p>

          {/* Intro Copy Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-xl rounded-2xl fest-border bg-smolder p-5 fest-shadow transition-transform duration-200 hover:-translate-y-0.5"
          >
            <p className="text-sm font-medium leading-relaxed text-ink-soft sm:text-base">
              {hero.description}
            </p>
          </motion.div>

          {/* Primary & Secondary CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <motion.a
                href={hero.primaryCta.href}
                data-cursor="pointer"
                whileHover={{ x: -2, y: -2 }}
                whileTap={{ x: 1, y: 1, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                className="inline-flex items-center gap-2.5 rounded-2xl fest-border bg-pink px-6 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-chrome fest-shadow"
              >
                <Ticket className="h-5 w-5" aria-hidden="true" />
                <span>{hero.primaryCta.label}</span>
              </motion.a>
            </Magnetic>

            <Magnetic>
              <motion.a
                href={hero.secondaryCta.href}
                whileHover={{ x: -2, y: -2 }}
                whileTap={{ x: 1, y: 1, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                className="inline-flex items-center gap-2.5 rounded-2xl fest-border bg-cyan px-6 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-void fest-shadow"
              >
                <Calendar className="h-5 w-5" aria-hidden="true" />
                <span>{hero.secondaryCta.label}</span>
              </motion.a>
            </Magnetic>
          </motion.div>

          {/* Countdown to Jan 7 */}
          {hero.countdownTargetIso && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
            >
              <CountdownTimer
                targetIso={hero.countdownTargetIso}
                label={hero.countdownLabel}
              />
            </motion.div>
          )}
        </div>

        {/* Right Column: Invited Artists Poster Carousel */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: artworkY }}
          className="relative lg:col-span-5"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-md"
            onMouseEnter={() => setIsCarouselPaused(true)}
            onMouseLeave={() => setIsCarouselPaused(false)}
          >
            {/* Top Floating Yellow Sticker */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [-2, 4, -2], rotate: [-3, -1.5, -3] }
              }
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-3 -top-5 z-20 rounded-xl fest-border bg-lime px-4 py-1.5 font-script text-lg font-bold text-void fest-shadow-sm sm:-left-6"
            >
              {hero.artworkSticker}
            </motion.div>

            {/* Invited Artists Carousel Card */}
            <div className="relative overflow-hidden rounded-[26px] fest-border bg-smolder p-5 text-chrome fest-shadow-lg sm:p-6">
              <div className="flex items-center justify-between gap-2 pb-3">
                <span className="rounded-full border border-chrome/30 bg-void px-3 py-1 text-[10px] font-black uppercase tracking-widest text-cyan">
                  INVITED ARTISTS
                </span>

                {slides.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)
                      }
                      aria-label="Previous artist poster"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-chrome bg-void text-chrome hover:bg-lime hover:text-void"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                      aria-label="Next artist poster"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-chrome bg-void text-chrome hover:bg-lime hover:text-void"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Slide Stage */}
              <div className="relative h-64 overflow-hidden rounded-2xl fest-border bg-void sm:h-72">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                    transition={{ duration: 0.25 }}
                    className="flex h-full w-full flex-col items-center justify-center p-5 text-center"
                  >
                    {currentSlide.posterUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={currentSlide.posterUrl}
                        alt={currentSlide.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <>
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl fest-border bg-pink text-chrome fest-shadow-sm">
                          <Music2 className="h-8 w-8" aria-hidden="true" />
                        </div>
                        <span className="mt-4 rounded-full bg-lime px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-void">
                          {currentSlide.dayLabel}
                        </span>
                        <h2 className="mt-3 font-display text-xl font-black uppercase text-chrome">
                          {currentSlide.name}
                        </h2>
                        <p className="mt-1 text-xs font-medium text-ink-muted">
                          {currentSlide.role}
                        </p>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Carousel Dots */}
              {slides.length > 1 && (
                <div className="mt-3 flex items-center justify-center gap-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Show ${s.name}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === slideIdx ? "w-6 bg-lime" : "w-2.5 bg-chrome/35"
                      }`}
                    />
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-cyan">
                    {hero.artworkMeta}
                  </p>
                  <p className="font-display text-lg font-black uppercase tracking-tight text-white">
                    {hero.artworkHeadline}
                  </p>
                </div>

                <Magnetic maxOffset={4}>
                  <motion.a
                    href="#event-lineup"
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    className="inline-flex items-center gap-1.5 rounded-xl fest-border bg-lime px-3.5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-void"
                  >
                    <Play className="h-3.5 w-3.5 fill-void" aria-hidden="true" />
                    <span>{hero.artworkActionLabel}</span>
                  </motion.a>
                </Magnetic>
              </div>
            </div>

            {/* Bottom Floating Cyan Stat Pill */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [2, -4, 2], rotate: [2, 0.5, 2] }
              }
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-4 right-3 z-20 rounded-full fest-border bg-cyan px-4 py-1.5 text-xs font-black uppercase tracking-wider text-void fest-shadow-sm"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {hero.artworkFloatingStat}
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
