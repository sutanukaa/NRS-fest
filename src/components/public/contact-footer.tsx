"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Loader2, MapPin, Phone, Send } from "lucide-react";
import type { ContactPerson, FestivalSiteData } from "@/types/festival";
import { Reveal } from "@/components/ui/reveal";
import { FestLogoMark, StickerBadge } from "@/components/ui/fest-primitives";
import { Magnetic } from "@/components/ui/magnetic";

interface ContactFooterProps {
  brand: FestivalSiteData["brand"];
  contactSection: FestivalSiteData["contactSection"];
  footer: FestivalSiteData["footer"];
}

const CONTACT_CARD_BG: Record<ContactPerson["accent"], string> = {
  pink: "bg-white",
  cyan: "bg-cyan",
  lime: "bg-lime",
};

const AVATAR_BG: Record<ContactPerson["accent"], string> = {
  pink: "bg-pink text-white",
  cyan: "bg-ink text-cyan",
  lime: "bg-orange text-ink",
};

export function ContactFooter({
  brand,
  contactSection,
  footer,
}: ContactFooterProps) {
  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    setIsSending(true);
    setSubmitted(false);
    setTimeout(() => {
      setIsSending(false);
      setSubmitted(true);
    }, 400);
  };

  return (
    <>
      <section id="contact-wall" className="bg-dots-paper py-16 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left: Organiser Desk Cards */}
          <div className="lg:col-span-5">
            <Reveal>
              <StickerBadge variant="cyan">
                <span>{contactSection.pillLabel}</span>
              </StickerBadge>

              <h2 className="mt-5 font-display text-3xl font-black uppercase leading-none tracking-tight text-ink sm:text-4xl">
                {contactSection.headline}
              </h2>

              <p className="mt-4 text-sm font-medium leading-relaxed text-ink-soft">
                {contactSection.description}
              </p>

              <div className="mt-6 space-y-4">
                {contactSection.contacts.map((person, idx) => (
                  <motion.div
                    key={person.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`flex items-center gap-4 rounded-2xl fest-border p-4 fest-shadow-sm transition-transform duration-200 hover:-translate-y-0.5 ${CONTACT_CARD_BG[person.accent]}`}
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl fest-border font-display text-sm font-black ${AVATAR_BG[person.accent]}`}
                    >
                      {person.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-script text-base font-bold leading-none text-violet">
                        {person.role}
                      </p>
                      <p className="mt-0.5 truncate font-display text-sm font-black text-ink">
                        {person.name}
                      </p>
                      <p className="text-xs font-medium text-ink-muted">{person.org}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold text-ink">
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>{person.phone}</span>
                      </p>
                    </div>
                  </motion.div>
                ))}

                <div className="flex items-start gap-3 rounded-2xl fest-border bg-white p-4 fest-shadow-sm">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-pink" aria-hidden="true" />
                  <p className="text-xs font-bold leading-relaxed text-ink">
                    {contactSection.venueAddress}
                  </p>
                </div>

                {/* Small Venue Map: NRSMCH Academic Building */}
                <div className="overflow-hidden rounded-2xl fest-border bg-white fest-shadow-sm">
                  <div className="flex items-center justify-between border-b-2 border-ink bg-lime px-3.5 py-2">
                    <span className="font-display text-[11px] font-black uppercase text-ink">
                      Main Venue: NRSMCH Academic Building
                    </span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Academic+Building+NRS+Medical+College+138+AJC+Bose+Road+Kolkata"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-extrabold underline text-ink hover:text-pink"
                    >
                      Open Map
                    </a>
                  </div>
                  <iframe
                    title="NRSMCH Academic Building Map"
                    src="https://maps.google.com/maps?q=Academic+Building,+NRS+Medical+College,+138+AJC+Bose+Road,+Kolkata&t=&z=16&ie=UTF8&iwloc=&output=embed"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-44 w-full border-0"
                  />
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Zine Wall Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.1} className="relative">
              <div className="absolute -top-4 right-5 z-10 rotate-2 rounded-xl fest-border bg-lime px-3.5 py-1 font-script text-lg font-bold text-ink fest-shadow-sm">
                {contactSection.formBadge}
              </div>

              <form
                onSubmit={handleSubmit}
                className="rounded-[24px] fest-border bg-white p-6 fest-shadow-lg sm:p-8"
              >
                <h3 className="font-display text-2xl font-black uppercase text-ink">
                  {contactSection.formTitle}
                </h3>
                <p className="mt-1.5 text-xs font-medium text-ink-muted sm:text-sm">
                  {contactSection.formSubtitle}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="zw-name" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Your Name *
                    </label>
                    <input
                      id="zw-name"
                      type="text"
                      required
                      placeholder="Your name"
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="zw-email" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Email / Contact *
                    </label>
                    <input
                      id="zw-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:bg-white"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="zw-topic" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      Wing / Topic
                    </label>
                    <select
                      id="zw-topic"
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-bold text-ink transition-colors focus:bg-white"
                    >
                      {contactSection.formTopics.map((topic) => (
                        <option key={topic}>{topic}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="zw-college" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                      College & Batch
                    </label>
                    <input
                      id="zw-college"
                      type="text"
                      placeholder="e.g. Campus Demo • 2026"
                      className="mt-1 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:bg-white"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="zw-message" className="block text-[11px] font-extrabold uppercase tracking-wider text-ink">
                    Your Question or Message *
                  </label>
                  <textarea
                    id="zw-message"
                    required
                    rows={4}
                    placeholder="Ask us anything about the demo festival..."
                    className="mt-1 w-full rounded-xl fest-border bg-paper px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:bg-white"
                  />
                </div>

                <Magnetic maxOffset={5}>
                  <motion.button
                    type="submit"
                    disabled={isSending}
                    whileHover={isSending ? undefined : { y: -2 }}
                    whileTap={isSending ? undefined : { scale: 0.97 }}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl fest-border bg-cyan px-6 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-ink fest-shadow-sm disabled:cursor-wait disabled:opacity-80"
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>SENDING...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>SEND TO BACKSTAGE DESK</span>
                      </>
                    )}
                  </motion.button>
                </Magnetic>

                <AnimatePresence>
                  {submitted && (
                    <motion.p
                      role="status"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-4 flex items-center gap-2 rounded-xl fest-border bg-lime/50 px-4 py-2.5 text-xs font-bold text-ink"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                      <span>
                        Demo message recorded locally! Backend submission will be wired in Phase 4.
                      </span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Final Curtain Footer */}
      <footer className="overflow-hidden border-t-[3px] border-ink bg-ink py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-5"
            >
              <div className="flex items-center gap-3">
                <motion.div
                  initial={prefersReducedMotion ? false : { rotate: -12, scale: 0.85 }}
                  whileInView={{ rotate: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                >
                  <FestLogoMark size={40} />
                </motion.div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-black text-white">
                      {brand.name}
                    </span>
                    <span className="rounded-full bg-pink px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      {brand.editionBadge}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-lime">{brand.demoNotice}</p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-xs font-medium leading-relaxed text-white/75">
                {footer.tagline}
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-3"
            >
              <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-cyan">
                Quick Sections
              </h3>
              <ul className="mt-3 space-y-2 text-xs font-bold text-white/80">
                {footer.quickLinks.map((link) => (
                  <li key={link.id}>
                    <a href={link.href} className="transition-colors hover:text-lime">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-4"
            >
              <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-pink">
                Info & Policies
              </h3>
              <ul className="mt-3 space-y-2 text-xs font-bold text-white/80">
                {footer.policies.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} className="transition-colors hover:text-lime">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          <div className="mt-10 border-t border-white/15 pt-6 text-center text-xs font-medium text-white/60 sm:text-left">
            {footer.copyrightNote}
          </div>
        </div>
      </footer>
    </>
  );
}
