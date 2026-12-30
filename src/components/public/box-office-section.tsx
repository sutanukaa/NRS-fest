"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Info, Phone, Ticket } from "lucide-react";
import type { PassTier, TreasurerContact } from "@/types/festival";
import { Reveal } from "@/components/ui/reveal";
import { StickerBadge } from "@/components/ui/fest-primitives";

interface BoxOfficeSectionProps {
  pillLabel: string;
  headline: string;
  subtitle: string;
  salesNotice: string;
  tiers: PassTier[];
  treasurers?: TreasurerContact[];
}

const TIER_BADGE_CLASSES: Record<PassTier["badgeColor"], string> = {
  pink: "bg-pink text-chrome",
  cyan: "bg-cyan text-void",
  orange: "bg-orange text-void",
  violet: "bg-violet text-chrome",
};

export function BoxOfficeSection({
  pillLabel,
  headline,
  subtitle,
  salesNotice,
  tiers,
  treasurers = [],
}: BoxOfficeSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="box-office"
      className="border-y-[3px] border-ink bg-dots-ink py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal className="mx-auto max-w-2xl text-center">
          <StickerBadge variant="lime">
            <span>{pillLabel}</span>
          </StickerBadge>

          <h2 className="mt-5 font-display text-3xl font-black uppercase leading-none tracking-tight sm:text-5xl">
            <span className="text-white">
              {headline.split(" ").slice(0, -1).join(" ")}{" "}
            </span>
            <span className="text-cyan">
              {headline.split(" ").slice(-1)[0]}
            </span>
          </h2>

          {subtitle && (
            <p className="mt-4 text-sm font-medium leading-relaxed text-white/80 sm:text-base">
              {subtitle}
            </p>
          )}

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-lime/60 bg-smolder px-4 py-1.5 text-xs font-bold text-lime">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{salesNotice}</span>
          </div>
        </Reveal>

        {/* Pass Cards Grid (shown only when pass tiers are configured) */}
        {tiers.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tiers.map((tier, idx) => (
              <motion.article
                key={tier.id}
                data-cursor="pointer"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  type: "spring",
                  stiffness: 290,
                  damping: 24,
                  delay: idx * 0.07,
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                className={`flex flex-col justify-between rounded-[22px] fest-border p-5 text-left fest-shadow ${
                  tier.cardBg === "lime" ? "bg-lime text-void" : "bg-smolder text-chrome"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full fest-border px-2.5 py-0.5 text-[10px] font-black uppercase ${TIER_BADGE_CLASSES[tier.badgeColor]}`}
                    >
                      {tier.badge}
                    </span>
                    <span className="font-display text-lg font-black">
                      {tier.priceLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-base font-black leading-snug">
                    {tier.title}
                  </h3>
                  <p className="mt-2 text-xs font-medium leading-relaxed opacity-85">
                    {tier.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1.5 border-t-2 border-dashed border-current/25 pt-3 text-[11px] font-extrabold">
                  <Ticket className="h-3.5 w-3.5 shrink-0 text-pink" aria-hidden="true" />
                  <span>{tier.perks}</span>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Treasurers Contact Desk */}
        {treasurers.length > 0 && (
          <Reveal delay={0.12} className="mt-10">
            <div className="rounded-[24px] fest-border bg-smolder p-6 text-chrome fest-shadow-cyan sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-chrome/20 pb-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-pink">
                    HOW TO GET YOUR PASS
                  </p>
                  <h3 className="mt-1 font-display text-xl font-black uppercase text-chrome">
                    CONTACT THE FEST TREASURERS
                  </h3>
                </div>
                <span className="rounded-full fest-border bg-lime px-3 py-1 text-xs font-extrabold uppercase text-void">
                  Direct Pass Issuance
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {treasurers.map((tr) => (
                  <div
                    key={tr.id}
                    className="flex flex-col justify-between rounded-2xl fest-border bg-void p-4 fest-shadow-sm"
                  >
                    <div>
                      <p className="font-script text-lg font-bold leading-none text-cyan">
                        {tr.role}
                      </p>
                      <h4 className="mt-1 font-display text-base font-black text-chrome">
                        {tr.name}
                      </h4>
                      {tr.note && (
                        <p className="mt-1 text-xs font-medium text-ink-muted">
                          {tr.note}
                        </p>
                      )}
                    </div>

                    <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-black text-lime">
                      <Phone className="h-4 w-4 text-pink" aria-hidden="true" />
                      <span>{tr.phone}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
