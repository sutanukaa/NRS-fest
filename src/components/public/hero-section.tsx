"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Calendar, Play, Sparkles, Ticket, Zap } from "lucide-react";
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

        {/* Right Artwork Column with subtle scroll depth */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: artworkY }}
          className="relative lg:col-span-5"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-md"
          >
            {/* Top Floating Lime Sticker */}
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

            {/* Dark Artwork Card */}
            <div className="relative overflow-hidden rounded-[26px] fest-border bg-smolder p-6 text-chrome fest-shadow-lg sm:p-7">
              <div className="relative mx-auto flex h-64 items-center justify-center sm:h-72">
                <svg
                  viewBox="0 0 320 260"
                  className="h-full w-full"
                  aria-label="Festival stylized graphic artwork"
                  role="img"
                >
                  <polygon points="160,130 20,20 110,10" fill="#2A1F3D" />
                  <polygon points="160,130 140,5 210,15" fill="#252E1E" />
                  <polygon points="160,130 250,20 310,95" fill="#172A35" />
                  <polygon points="160,130 295,180 230,245" fill="#321F2B" />
                  <polygon points="160,130 40,220 10,145" fill="#2C201B" />

                  <motion.g
                    transform="translate(175, 48)"
                    animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                    transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "48px 48px" }}
                  >
                    <circle cx="48" cy="48" r="46" fill="#151520" stroke="#F5EBF0" strokeWidth="2.5" />
                    <circle cx="48" cy="48" r="36" fill="none" stroke="#00E5FF" strokeWidth="1.5" strokeDasharray="6 4" />
                    <circle cx="48" cy="48" r="24" fill="none" stroke="#FF1F7A" strokeWidth="1.5" />
                    <circle cx="48" cy="48" r="14" fill="#D2FF00" stroke="#11111A" strokeWidth="2" />
                    <circle cx="48" cy="48" r="4" fill="#11111A" />
                  </motion.g>

                  <g transform="translate(88, 22) rotate(-25)">
                    <rect x="0" y="0" width="22" height="90" rx="4" fill="#FF6B00" stroke="#11111A" strokeWidth="2.5" />
                    <rect x="-4" y="-14" width="30" height="22" rx="4" fill="#D2FF00" stroke="#11111A" strokeWidth="2.5" />
                    <line x1="0" y1="25" x2="22" y2="25" stroke="#11111A" strokeWidth="2" />
                    <line x1="0" y1="45" x2="22" y2="45" stroke="#11111A" strokeWidth="2" />
                    <line x1="0" y1="65" x2="22" y2="65" stroke="#11111A" strokeWidth="2" />
                  </g>

                  <motion.g
                    animate={prefersReducedMotion ? undefined : { scale: [1, 1.04, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "160px 155px" }}
                  >
                    <path
                      d="M160 218C160 218 102 182 102 135C102 113 119 98 138 98C150 98 157 104 160 111C163 104 170 98 182 98C201 98 218 113 218 135C218 182 160 218 160 218Z"
                      fill="#FF1F7A"
                      stroke="#11111A"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M110 152H134L144 134L156 172L168 124L178 152H208"
                      stroke="#D2FF00"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect x="150" y="82" width="20" height="16" rx="5" fill="#00E5FF" stroke="#11111A" strokeWidth="2.5" />
                  </motion.g>

                  <path
                    d="M255 152L260 164L273 166L263 175L266 188L255 181L244 188L247 175L237 166L250 164L255 152Z"
                    fill="#D2FF00"
                    stroke="#11111A"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>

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
