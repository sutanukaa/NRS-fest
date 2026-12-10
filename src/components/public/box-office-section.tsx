"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Info, Loader2, Sparkles, Ticket } from "lucide-react";
import type { PassTier } from "@/types/festival";
import { Reveal } from "@/components/ui/reveal";
import { StickerBadge } from "@/components/ui/fest-primitives";
import { Magnetic } from "@/components/ui/magnetic";

interface BoxOfficeSectionProps {
  pillLabel: string;
  headline: string;
  subtitle: string;
  salesEnabled: boolean;
  salesNotice: string;
  tiers: PassTier[];
  competitions: string[];
  defaultCollegePlaceholder: string;
}

const TIER_BADGE_CLASSES: Record<PassTier["badgeColor"], string> = {
  pink: "bg-pink text-white",
  cyan: "bg-cyan text-ink",
  orange: "bg-orange text-ink",
  violet: "bg-violet text-white",
};

export function BoxOfficeSection({
  pillLabel,
  headline,
  subtitle,
  salesEnabled,
  salesNotice,
  tiers,
  competitions,
  defaultCollegePlaceholder,
}: BoxOfficeSectionProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>(tiers[0]?.id ?? "");
  const [selectedComps, setSelectedComps] = useState<string[]>([]);
  const [fullName, setFullName] = useState("");
  const [wingChoice, setWingChoice] = useState("Academic Wing");
  const [batchYear, setBatchYear] = useState("1st Year");
  const [college, setCollege] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewGenerated, setPreviewGenerated] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const selectedTier = tiers.find((t) => t.id === selectedTierId) ?? tiers[0];

  const toggleComp = (comp: string) => {
    setSelectedComps((prev) =>
      prev.includes(comp) ? prev.filter((item) => item !== comp) : [...prev, comp]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;
    setIsGenerating(true);
    setPreviewGenerated(false);
    setTimeout(() => {
      setIsGenerating(false);
      setPreviewGenerated(true);
    }, 450);
  };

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

          <p className="mt-4 text-sm font-medium leading-relaxed text-white/80 sm:text-base">
            {subtitle}
          </p>

          {!salesEnabled && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-lime/60 bg-ink-soft px-4 py-1.5 text-xs font-bold text-lime">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{salesNotice}</span>
            </div>
          )}
        </Reveal>

        {/* Two-column Configurator */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Ticket Stubs + Competition Checklist */}
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h3 className="flex items-center gap-2.5 font-display text-sm font-extrabold uppercase tracking-wider text-white">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-pink text-xs font-black text-white">
                  1
                </span>
                <span>CHOOSE YOUR TICKET STUB</span>
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {tiers.map((tier, idx) => {
                  const isSelected = tier.id === selectedTierId;
                  return (
                    <motion.button
                      key={tier.id}
                      type="button"
                      data-cursor="pointer"
                      aria-pressed={isSelected}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 34, scale: 0.95 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        type: "spring",
                        stiffness: 290,
                        damping: 24,
                        delay: idx * 0.07,
                      }}
                      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                      onClick={() => setSelectedTierId(tier.id)}
                      className={`flex flex-col justify-between rounded-[20px] fest-border p-4 text-left transition-all duration-150 ${
                        tier.cardBg === "lime" ? "bg-lime text-ink" : "bg-white text-ink"
                      } ${
                        isSelected
                          ? "ring-4 ring-pink fest-shadow-pink"
                          : "fest-shadow-sm opacity-90 hover:opacity-100"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full fest-border px-2.5 py-0.5 text-[10px] font-black uppercase ${TIER_BADGE_CLASSES[tier.badgeColor]}`}
                          >
                            {tier.badge}
                          </span>
                          <span className="font-display text-xl font-black text-ink">
                            {tier.priceLabel}
                          </span>
                        </div>

                        <h4 className="mt-3 font-display text-base font-black leading-snug text-ink">
                          {tier.title}
                        </h4>
                        <p className="mt-1.5 text-xs font-medium leading-relaxed text-ink/80">
                          {tier.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t-2 border-dashed border-ink/25 pt-2.5 text-[11px] font-extrabold text-ink">
                        <span>• {tier.perks}</span>
                        {isSelected && (
                          <motion.span
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] text-lime"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            SELECTED
                          </motion.span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Competition Checkboxes */}
            <div>
              <h3 className="flex items-center gap-2.5 font-display text-sm font-extrabold uppercase tracking-wider text-white">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-cyan text-xs font-black text-ink">
                  2
                </span>
                <span>TICK COMPETITIONS TO PREVIEW</span>
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {competitions.map((comp) => {
                  const checked = selectedComps.includes(comp);
                  return (
                    <label
                      key={comp}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl fest-border px-3.5 py-2.5 text-xs font-bold transition-all duration-150 active:scale-[0.99] ${
                        checked
                          ? "bg-cyan text-ink fest-shadow-sm"
                          : "bg-white text-ink hover:bg-paper"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleComp(comp)}
                        className="h-4 w-4 accent-pink"
                      />
                      <span className="truncate">{comp}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Delegate Stamp Ticket Assembly */}
          <div className="lg:col-span-5">
            <motion.form
              onSubmit={handleSubmit}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 32, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: "spring", stiffness: 260, damping: 24, delay: 0.12 }}
              className="rounded-[24px] fest-border bg-white p-6 text-ink fest-shadow-pink"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg fest-border bg-lime text-xs font-black text-ink">
                  3
                </span>
                <h3 className="font-display text-base font-black uppercase text-ink">
                  DELEGATE STAMP (DEMO)
                </h3>
              </div>

              <div className="mt-5 space-y-3.5">
                <div>
                  <label htmlFor="bo-name" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                    Full Name *
                  </label>
                  <input
                    id="bo-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Demo Participant"
                    className="mt-1 w-full rounded-xl fest-border bg-paper px-3.5 py-2 text-sm font-medium text-ink transition-colors focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bo-wing" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Track / Stream
                    </label>
                    <select
                      id="bo-wing"
                      value={wingChoice}
                      onChange={(e) => setWingChoice(e.target.value)}
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3 py-2 text-xs font-bold text-ink transition-colors focus:bg-white"
                    >
                      <option>Academic Wing</option>
                      <option>Cultural Wing</option>
                      <option>Both Wings</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bo-year" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Year / Batch
                    </label>
                    <select
                      id="bo-year"
                      value={batchYear}
                      onChange={(e) => setBatchYear(e.target.value)}
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3 py-2 text-xs font-bold text-ink transition-colors focus:bg-white"
                    >
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd / Final Year</option>
                      <option>Alumni</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="bo-college" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                    College / Institution
                  </label>
                  <input
                    id="bo-college"
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder={defaultCollegePlaceholder}
                    className="mt-1 w-full rounded-xl fest-border bg-paper px-3.5 py-2 text-sm font-medium text-ink transition-colors focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bo-email" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Email *
                    </label>
                    <input
                      id="bo-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3 py-2 text-xs font-medium text-ink transition-colors focus:bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="bo-phone" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Phone (Demo)
                    </label>
                    <input
                      id="bo-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 00000 00000"
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3 py-2 text-xs font-medium text-ink transition-colors focus:bg-white"
                    />
                  </div>
                </div>

                {/* Live Summary Box with animated perforation draw */}
                <div className="rounded-xl bg-paper p-3.5 relative">
                  <motion.div
                    aria-hidden="true"
                    initial={prefersReducedMotion ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-2.5 h-0.5 w-full origin-left border-t-2 border-dashed border-ink"
                  />
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-ink-muted">
                    <span>Selected Tier:</span>
                    <span className="text-right font-extrabold text-ink">{selectedTier?.title}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs font-bold text-ink-muted">
                    <span>Competitions Ticked:</span>
                    <span className="font-extrabold text-ink">{selectedComps.length}</span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-ink/20 pt-2">
                    <span className="font-display text-sm font-black uppercase text-ink">
                      DEMO TOTAL:
                    </span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={selectedTier?.id}
                        initial={{ scale: 0.9, opacity: 0.5 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0.5 }}
                        transition={{ duration: 0.16 }}
                        className="rounded-lg fest-border bg-lime px-3 py-1 font-display text-base font-black text-ink"
                      >
                        {selectedTier?.priceLabel}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <Magnetic className="w-full" maxOffset={4}>
                  <motion.button
                    type="submit"
                    data-cursor="pointer"
                    disabled={isGenerating}
                    whileHover={isGenerating ? undefined : { y: -2 }}
                    whileTap={isGenerating ? undefined : { scale: 0.98 }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl fest-border bg-pink px-5 py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-white fest-shadow-sm disabled:cursor-wait disabled:opacity-80"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>GENERATING PREVIEW...</span>
                      </>
                    ) : (
                      <>
                        <Ticket className="h-4 w-4" aria-hidden="true" />
                        <span>PREVIEW DEMO E-PASS</span>
                      </>
                    )}
                  </motion.button>
                </Magnetic>
              </div>

              <AnimatePresence>
                {previewGenerated && (
                  <motion.div
                    role="status"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="mt-4 rounded-xl fest-border bg-lime/40 p-3.5 text-xs font-bold text-ink"
                  >
                    <p className="flex items-center gap-1.5 font-display text-xs font-black uppercase">
                      <Sparkles className="h-4 w-4 text-pink" aria-hidden="true" />
                      Demo Pass Preview Ready (Not a Paid Ticket)
                    </p>
                    <p className="mt-1">
                      {fullName || "Participant"} • {selectedTier?.title} ({selectedComps.length}{" "}
                      {selectedComps.length === 1 ? "event" : "events"}). No payment or live
                      registration was submitted.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.form>
          </div>
        </div>
      </div>
    </section>
  );
}
