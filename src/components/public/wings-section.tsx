"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Microscope, Music2, Sparkles } from "lucide-react";
import type { FestivalWing, WingId } from "@/types/festival";
import { StickerBadge } from "@/components/ui/fest-primitives";
import { Magnetic } from "@/components/ui/magnetic";

interface WingsSectionProps {
  pillLabel: string;
  headlineStart: string;
  headlineAccent: string;
  wings: [FestivalWing, FestivalWing];
  onSelectWing: (wing: WingId) => void;
}

export function WingsSection({
  pillLabel,
  headlineStart,
  headlineAccent,
  wings,
  onSelectWing,
}: WingsSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  const handleExplore = (wingId: WingId) => {
    onSelectWing(wingId);
    const target = document.getElementById("event-lineup");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="festival-wings"
      className="overflow-hidden border-y-[3px] border-ink bg-dots-ink py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <StickerBadge variant="lime">
            <span>{pillLabel}</span>
          </StickerBadge>

          <h2 className="mx-auto mt-6 max-w-3xl font-display text-3xl font-black uppercase leading-[0.98] tracking-tight sm:text-5xl">
            {headlineStart}
            <span className="text-pink">{headlineAccent}</span>
          </h2>
        </motion.div>

        {/* Split-Screen Reveal Panels */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {wings.map((wing, idx) => {
            const isCyan = wing.theme === "cyan";
            const enterFromX = idx === 0 ? -48 : 48;

            return (
              <motion.article
                key={wing.id}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: enterFromX, y: 12 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -6 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] fest-border p-6 transition-shadow duration-200 sm:p-8 ${
                  isCyan
                    ? "bg-dots-cyan text-void fest-shadow-lime hover:shadow-[9px_9px_0px_var(--flame-ion)]"
                    : "bg-dots-pink text-chrome fest-shadow-cyan hover:shadow-[9px_9px_0px_var(--wing-cryo)]"
                }`}
              >
                {/* Decorative Illustration entering on a diagonal path */}
                <motion.div
                  aria-hidden="true"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: idx === 0 ? -24 : 24, y: 24, rotate: idx === 0 ? -20 : 20 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: 0.2 + idx * 0.1 }}
                  className={`pointer-events-none -right-6 -bottom-6 absolute flex h-36 w-36 items-center justify-center rounded-full border-[3px] border-dashed transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 ${
                    isCyan ? "border-ink/20 bg-white/15" : "border-white/25 bg-ink/15"
                  }`}
                >
                  {isCyan ? (
                    <Microscope className="h-14 w-14 opacity-25" />
                  ) : (
                    <Music2 className="h-14 w-14 opacity-25" />
                  )}
                </motion.div>

                <div className="relative z-10">
                  {/* Top Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full fest-border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                        isCyan ? "bg-void text-chrome" : "bg-lime text-void"
                      }`}
                    >
                      {isCyan ? (
                        <Microscope className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                      ) : (
                        <Music2 className="h-3.5 w-3.5 text-void" aria-hidden="true" />
                      )}
                      {wing.badgeLabel}
                    </span>

                    <span
                      className={`font-script text-xl font-bold -rotate-2 transition-transform duration-200 group-hover:rotate-0 ${
                        isCyan ? "text-void" : "text-lime"
                      }`}
                    >
                      {wing.scriptNote}
                    </span>
                  </div>

                  {/* Title with Clip-Path Mask Reveal */}
                  <motion.h3
                    initial={
                      prefersReducedMotion
                        ? false
                        : { clipPath: "inset(0 100% 0 0)" }
                    }
                    whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.18 + idx * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`mt-5 font-display text-2xl font-black uppercase tracking-tight sm:text-4xl ${
                      isCyan ? "text-void" : "text-chrome drop-shadow-[2px_2px_0px_#09060e]"
                    }`}
                  >
                    {wing.title}
                  </motion.h3>

                  {/* Description Box */}
                  <div className="mt-4 rounded-2xl fest-border bg-smolder p-4 text-sm font-medium leading-relaxed text-chrome">
                    {wing.description}
                  </div>

                  {/* Staggered Highlights List */}
                  <ul className="mt-5 space-y-3">
                    {wing.highlights.map((item, itemIdx) => (
                      <motion.li
                        key={item}
                        initial={prefersReducedMotion ? false : { opacity: 0, x: idx === 0 ? -16 : 16 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.36,
                          delay: 0.24 + itemIdx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="flex items-center gap-3 rounded-xl fest-border bg-void px-4 py-2.5 text-sm font-bold text-chrome fest-shadow-sm transition-transform duration-150 group-hover:translate-x-0.5"
                      >
                        <span
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full fest-border text-xs font-black text-void ${
                            isCyan ? "bg-lime" : "bg-orange"
                          }`}
                        >
                          {isCyan ? (
                            itemIdx + 1
                          ) : (
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <div className="relative z-10 mt-7">
                  <Magnetic>
                    <motion.button
                      type="button"
                      whileHover={{ x: 2, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 450, damping: 25 }}
                      onClick={() => handleExplore(wing.id)}
                      className={`inline-flex items-center gap-2 rounded-xl fest-border px-5 py-3 font-display text-xs font-extrabold uppercase tracking-wider fest-shadow-sm ${
                        isCyan ? "bg-void text-chrome" : "bg-lime text-void"
                      }`}
                    >
                      <span>{wing.ctaLabel}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.button>
                  </Magnetic>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
