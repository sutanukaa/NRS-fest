"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { Menu, Ticket, X } from "lucide-react";
import type { NavItem } from "@/types/festival";
import { Magnetic } from "@/components/ui/magnetic";

interface StickyNavbarProps {
  brandName: string;
  editionBadge: string;
  subtitle: string;
  navigation: NavItem[];
  boxOfficeCta: { label: string; href: string };
}

export function StickyNavbar({
  brandName,
  editionBadge,
  subtitle,
  navigation,
  boxOfficeCta,
}: StickyNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 24;
    if (next !== isScrolled) {
      setIsScrolled(next);
    }
  });

  // Track active section with IntersectionObserver (no expensive scroll listeners)
  useEffect(() => {
    const navIds = navigation
      .map((item) => item.href.replace(/^#/, ""))
      .filter(Boolean);
    const boxOfficeId = boxOfficeCta.href.replace(/^#/, "");
    const allIds = Array.from(new Set([...navIds, boxOfficeId].filter(Boolean)));

    const elements = allIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleMap.delete(entry.target.id);
          }
        });

        let bestId = "";
        let bestRatio = 0;
        visibleMap.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: "-15% 0px -60% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [navigation, boxOfficeCta.href]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      id="top"
      className={`sticky top-0 z-50 w-full border-b-[2.5px] border-chrome transition-all duration-200 ${
        isScrolled
          ? "bg-void/95 shadow-[0_4px_0px_rgba(176,38,255,0.35)] backdrop-blur-md"
          : "bg-void/90 backdrop-blur-sm"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-200 sm:px-6 lg:px-8 ${
          isScrolled ? "py-2.5" : "py-3"
        }`}
      >
        {/* Brand Lockup + College & Festival Committee Logos */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <a href="#top" className="group flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ecstacy-logo.jpg"
              alt={`${brandName} ${editionBadge} — ${subtitle}`}
              className="h-14 w-auto object-contain mix-blend-lighten transition-transform duration-200 group-hover:scale-105 group-active:scale-95 sm:h-16 md:h-20"
            />
          </a>

          {/* College Logo & Festival Committee Logo Slots */}
          <div className="hidden items-center gap-2 border-l-2 border-chrome/25 pl-3 sm:flex">
            <div
              title="NRSMCH College Logo (Placeholder)"
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-chrome bg-smolder text-center font-display text-[9px] font-black leading-tight text-cyan"
            >
              NRSMCH
            </div>
            <div
              title="NRSMC Festival Committee Logo (Placeholder)"
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-chrome bg-smolder text-center font-display text-[9px] font-black leading-tight text-lime"
            >
              FEST
              <br />
              COM
            </div>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
          {navigation.map((item) => {
            const targetId = item.href.replace(/^#/, "");
            const isActive = activeId === targetId;

            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={`group relative rounded-lg px-3 py-1.5 text-sm font-bold transition-colors ${
                  isActive ? "text-ink" : "text-ink-soft hover:text-ink"
                }`}
              >
                <span className="relative z-10">{item.label}</span>

                {/* Active section animated pill */}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-x-2 bottom-0.5 h-[3px] rounded-full bg-pink"
                  />
                )}

                {/* Hover underline for inactive items */}
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0.5 h-[2.5px] origin-left scale-x-0 rounded-full bg-cyan transition-transform duration-200 group-hover:scale-x-100"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right CTA + Mobile Trigger */}
        <div className="flex items-center gap-3">
          <Magnetic>
            <motion.a
              href={boxOfficeCta.href}
              data-cursor="pointer"
              whileHover={{ y: -2 }}
              whileTap={{ y: 1, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              className="hidden items-center gap-2 rounded-xl fest-border bg-lime px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm sm:inline-flex"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>{boxOfficeCta.label}</span>
            </motion.a>
          </Magnetic>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl fest-border bg-smolder text-chrome fest-shadow-sm lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t-[2.5px] border-chrome bg-void lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5 px-4 py-4">
              {navigation.map((item, idx) => {
                const targetId = item.href.replace(/^#/, "");
                const isActive = activeId === targetId;

                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.18 }}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-base font-bold transition-colors ${
                      isActive
                        ? "fest-border bg-lime text-void"
                        : "text-chrome hover:bg-smolder"
                    }`}
                  >
                    {item.label}
                  </motion.a>
                );
              })}
              <a
                href={boxOfficeCta.href}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl fest-border bg-lime px-4 py-3 text-sm font-extrabold uppercase tracking-wider text-void fest-shadow-sm active:translate-y-0.5"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>{boxOfficeCta.label}</span>
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
