"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Loader2, MapPin, Phone, Send } from "lucide-react";
import type { ContactPerson, FestivalSiteData } from "@/types/festival";
import { Reveal } from "@/components/ui/reveal";
import { StickerBadge } from "@/components/ui/fest-primitives";
import { Magnetic } from "@/components/ui/magnetic";

interface ContactFooterProps {
  brand: FestivalSiteData["brand"];
  contactSection: FestivalSiteData["contactSection"];
  footer: FestivalSiteData["footer"];
}

const CONTACT_CARD_BG: Record<ContactPerson["accent"], string> = {
  pink: "bg-smolder text-chrome",
  cyan: "bg-cyan text-void",
  lime: "bg-lime text-void",
};

const AVATAR_BG: Record<ContactPerson["accent"], string> = {
  pink: "bg-pink text-chrome",
  cyan: "bg-void text-cyan",
  lime: "bg-orange text-void",
};

export function ContactFooter({
  brand,
  contactSection,
  footer,
}: ContactFooterProps) {
  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [zwName, setZwName] = useState("");
  const [zwEmail, setZwEmail] = useState("");
  const [zwTopic, setZwTopic] = useState(contactSection.formTopics[0] ?? "General");
  const [zwCollege, setZwCollege] = useState("");
  const [zwMessage, setZwMessage] = useState("");
  const prefersReducedMotion = useReducedMotion();

  const targetEmail = contactSection.zineEmail || "anamitraforwork@gmail.com";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    setIsSending(true);
    setSubmitted(false);

    const subject = `[ECSTASY 2K26 Zine Wall] ${zwTopic} — ${zwName || "Visitor"}`;
    const body = [
      `Name: ${zwName}`,
      `Email/Contact: ${zwEmail}`,
      `Topic: ${zwTopic}`,
      `College & Batch: ${zwCollege || "N/A"}`,
      "",
      "Message:",
      zwMessage,
    ].join("\n");

    const mailtoUrl = `mailto:${encodeURIComponent(
      targetEmail
    )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;

    setTimeout(() => {
      setIsSending(false);
      setSubmitted(true);
    }, 350);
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
                      <p className="font-script text-base font-bold leading-none opacity-85">
                        {person.role}
                      </p>
                      <p className="mt-0.5 truncate font-display text-sm font-black">
                        {person.name}
                      </p>
                      <p className="text-xs font-medium opacity-75">{person.org}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold">
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>{person.phone}</span>
                      </p>
                    </div>
                  </motion.div>
                ))}

                <div className="flex items-start gap-3 rounded-2xl fest-border bg-smolder p-4 fest-shadow-sm">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-pink" aria-hidden="true" />
                  <p className="text-xs font-bold leading-relaxed text-chrome">
                    {contactSection.venueAddress}
                  </p>
                </div>

                {/* Small Venue Map: NRSMCH Academic Building */}
                <div className="overflow-hidden rounded-2xl fest-border bg-smolder fest-shadow-sm">
                  <div className="flex items-center justify-between border-b-2 border-chrome bg-lime px-3.5 py-2">
                    <span className="font-display text-[11px] font-black uppercase text-void">
                      Main Venue: NRSMCH Academic Building
                    </span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Academic+Building+NRS+Medical+College+138+AJC+Bose+Road+Kolkata"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-extrabold underline text-void hover:text-pink"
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
                  {contactSection.venuePins && contactSection.venuePins.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 border-t-2 border-chrome/25 bg-void px-3.5 py-2.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-ink-muted">
                        Campus Venues:
                      </span>
                      {contactSection.venuePins.map((pin) => (
                        <span
                          key={pin.id}
                          title={pin.label}
                          className="rounded-full border border-chrome bg-smolder px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-cyan"
                        >
                          {pin.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Zine Wall Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.1} className="relative">
              <div className="absolute -top-4 right-5 z-10 rotate-2 rounded-xl fest-border bg-lime px-3.5 py-1 font-script text-lg font-bold text-void fest-shadow-sm">
                {contactSection.formBadge}
              </div>

              <form
                onSubmit={handleSubmit}
                className="rounded-[24px] fest-border bg-smolder p-6 text-chrome fest-shadow-lg sm:p-8"
              >
                <h3 className="font-display text-2xl font-black uppercase text-chrome">
                  {contactSection.formTitle}
                </h3>
                <p className="mt-1.5 text-xs font-medium text-ink-muted sm:text-sm">
                  {contactSection.formSubtitle}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="zw-name" className="block text-[11px] font-extrabold uppercase tracking-wider text-chrome">
                      Your Name *
                    </label>
                    <input
                      id="zw-name"
                      type="text"
                      required
                      value={zwName}
                      onChange={(e) => setZwName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome placeholder:text-ink-muted focus:bg-void"
                    />
                  </div>
                  <div>
                    <label htmlFor="zw-email" className="block text-[11px] font-extrabold uppercase tracking-wider text-chrome">
                      Email / Contact *
                    </label>
                    <input
                      id="zw-email"
                      type="email"
                      required
                      value={zwEmail}
                      onChange={(e) => setZwEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome placeholder:text-ink-muted focus:bg-void"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="zw-topic" className="block text-[11px] font-extrabold uppercase tracking-wider text-chrome">
                      Wing / Topic
                    </label>
                    <select
                      id="zw-topic"
                      value={zwTopic}
                      onChange={(e) => setZwTopic(e.target.value)}
                      className="mt-1 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-bold text-chrome focus:bg-void"
                    >
                      {contactSection.formTopics.map((topic) => (
                        <option key={topic}>{topic}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="zw-college" className="block text-[11px] font-extrabold uppercase tracking-wider text-chrome">
                      College & Batch
                    </label>
                    <input
                      id="zw-college"
                      type="text"
                      value={zwCollege}
                      onChange={(e) => setZwCollege(e.target.value)}
                      placeholder="e.g. NRSMCH • 2026"
                      className="mt-1 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome placeholder:text-ink-muted focus:bg-void"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="zw-message" className="block text-[11px] font-extrabold uppercase tracking-wider text-chrome">
                    Your Question or Message *
                  </label>
                  <textarea
                    id="zw-message"
                    required
                    rows={4}
                    value={zwMessage}
                    onChange={(e) => setZwMessage(e.target.value)}
                    placeholder="Ask us anything about the fest..."
                    className="mt-1 w-full rounded-xl fest-border bg-void px-3.5 py-2.5 text-sm font-medium text-chrome placeholder:text-ink-muted focus:bg-void"
                  />
                </div>

                <Magnetic maxOffset={5}>
                  <motion.button
                    type="submit"
                    disabled={isSending}
                    whileHover={isSending ? undefined : { y: -2 }}
                    whileTap={isSending ? undefined : { scale: 0.97 }}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl fest-border bg-cyan px-6 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm disabled:cursor-wait disabled:opacity-80"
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
                      className="mt-4 flex items-center gap-2 rounded-xl fest-border bg-lime px-4 py-2.5 text-xs font-bold text-void"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-void" aria-hidden="true" />
                      <span>
                        Prepared for {targetEmail} — notes are collected privately via email and are not shown publicly on the website.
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
      <footer className="overflow-hidden border-t-[2.5px] border-chrome bg-smolder py-12 text-chrome">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-5"
            >
              <div className="flex flex-col items-start gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ecstacy-logo.jpg"
                    alt={`${brand.name} ${brand.editionBadge}`}
                    className="h-20 w-auto object-contain mix-blend-lighten sm:h-24"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/nrsmch-logo.jpg"
                    alt="Nil Ratan Sircar Medical College Logo"
                    className="h-14 w-auto object-contain mix-blend-lighten sm:h-16"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/fest-committee-logo.png"
                    alt="NRSMC Festival Committee Logo"
                    className="h-14 w-14 rounded-full bg-white/95 object-contain p-0.5 sm:h-16 sm:w-16"
                  />
                </div>
                <p className="text-xs font-bold text-lime">{brand.demoNotice}</p>
              </div>
              <p className="mt-4 max-w-sm text-xs font-medium leading-relaxed text-white/75">
                {footer.tagline}
              </p>

              {footer.socials && footer.socials.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {footer.socials.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={soc.label}
                      title={soc.label}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl fest-border bg-void text-chrome fest-shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-lime hover:text-void"
                    >
                      {soc.platform === "whatsapp" && (
                        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.37-.15-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.19-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                        </svg>
                      )}
                      {soc.platform === "instagram" && (
                        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zm8.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                        </svg>
                      )}
                      {soc.platform === "facebook" && (
                        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                          <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14c-.29-.04-1.3-.14-2.48-.14-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32z" />
                        </svg>
                      )}
                    </a>
                  ))}
                </div>
              )}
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

          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-6 text-center text-xs font-medium text-white/60 sm:flex-row sm:text-left">
            <span>{footer.copyrightNote}</span>
            {footer.creditNote && (
              <span className="font-bold text-lime">{footer.creditNote}</span>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
