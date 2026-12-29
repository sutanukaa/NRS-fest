"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Landmark, Sparkles, Stethoscope } from "lucide-react";
import type { IntroContent, IntroHighlightCard } from "@/types/festival";
import { SparkleStar } from "@/components/ui/reveal";
import { StickerBadge } from "@/components/ui/fest-primitives";

const CARD_BG_CLASSES: Record<IntroHighlightCard["bgColor"], string> = {
  white: "bg-smolder text-chrome",
  cyan: "bg-cyan text-void",
  orange: "bg-orange text-void",
  lime: "bg-lime text-void",
};

function CardIcon({ name }: { name: IntroHighlightCard["iconName"] }) {
  if (name === "stethoscope") return <Stethoscope className="h-5 w-5 text-void" aria-hidden="true" />;
  if (name === "landmark") return <Landmark className="h-5 w-5 text-void" aria-hidden="true" />;
  return <Sparkles className="h-5 w-5 text-void" aria-hidden="true" />;
}

function CountUpStat({
  target,
  suffix = "",
  label,
  bgClass,
}: {
  target: number;
  suffix?: string;
  label: string;
  bgClass: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || !isInView) return;

    const controls = animate(0, target, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, target, prefersReducedMotion]);

  const shownValue = prefersReducedMotion ? target : display;

  return (
    <div
      ref={ref}
      className={`rounded-2xl fest-border px-5 py-3.5 text-center fest-shadow-sm ${bgClass}`}
    >
      <p className="font-display text-2xl font-black sm:text-3xl">
        {shownValue.toLocaleString("en-IN")}
        {suffix}
      </p>
      <p className="mt-0.5 text-[11px] font-extrabold uppercase tracking-wider opacity-85">
        {label}
      </p>
    </div>
  );
}

interface IntroSectionProps {
  intro: IntroContent;
}

export function IntroSection({ intro }: IntroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const decorLeftY = useTransform(scrollYProgress, [0, 1], [28, -36]);
  const decorRightY = useTransform(scrollYProgress, [0, 1], [-20, 36]);

  const cardEntrances = [
    { x: -42, y: 18, rotate: -5, settleRotate: -1 },
    { x: 0, y: 42, rotate: 0, settleRotate: 0 },
    { x: 42, y: 18, rotate: 5, settleRotate: 1 },
  ];

  return (
    <section
      ref={sectionRef}
      id="campus-spirit"
      className="relative overflow-hidden bg-dots-paper py-16 sm:py-20 lg:py-24"
    >
      {/* Layered parallax decorative elements */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: decorLeftY }}
        className="pointer-events-none absolute left-6 top-16 hidden lg:block"
      >
        <SparkleStar color="var(--lime)" size={34} />
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: decorRightY }}
        className="pointer-events-none absolute bottom-16 right-8 hidden h-10 w-10 rotate-12 rounded-xl fest-border bg-pink fest-shadow-sm lg:block"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <StickerBadge variant="violet" tilt="left">
            <span>{intro.pillLabel}</span>
          </StickerBadge>

          <h2 className="mt-6 font-display text-3xl font-black uppercase leading-[0.98] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {intro.headlineLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base font-medium leading-relaxed text-ink-soft sm:text-lg">
            <span className="mr-1.5 inline-block rounded-md fest-border bg-lime px-2 py-0.5 font-display text-xs font-black uppercase text-void">
              {intro.highlightedBrand}
            </span>
            {intro.description}
          </p>
        </motion.div>

        {/* Count-Up Stats Strip (CMS-driven with defaults) */}
        <div className="mx-auto mt-9 grid max-w-2xl grid-cols-3 gap-3 sm:gap-5">
          {(
            intro.stats && intro.stats.length > 0
              ? intro.stats
              : [
                  { value: 5, label: "Fest Days", bgClass: "bg-lime text-void" },
                  { value: 2, label: "Festival Wings", bgClass: "bg-smolder text-chrome" },
                  { value: 1000, suffix: "+", label: "Expected Crowd", bgClass: "bg-cyan text-void" },
                ]
          ).map((stat, idx) => (
            <CountUpStat
              key={`${stat.label}-${idx}`}
              target={stat.value}
              suffix={stat.suffix}
              label={stat.label}
              bgClass={
                stat.bgClass === "bg-white"
                  ? "bg-smolder text-chrome"
                  : stat.bgClass === "bg-lime"
                  ? "bg-lime text-void"
                  : stat.bgClass === "bg-cyan"
                  ? "bg-cyan text-void"
                  : stat.bgClass ??
                    (idx === 0
                      ? "bg-lime text-void"
                      : idx === 1
                      ? "bg-smolder text-chrome"
                      : "bg-cyan text-void")
              }
            />
          ))}
        </div>

        {/* Collage Assembly Cards */}
        <div
          className={`mt-12 grid grid-cols-1 gap-6 lg:gap-7 ${
            intro.cards.length === 2
              ? "mx-auto max-w-4xl md:grid-cols-2"
              : "md:grid-cols-3"
          }`}
        >
          {intro.cards.map((card, index) => {
            const motionCfg = cardEntrances[index] ?? cardEntrances[1];

            return (
              <motion.article
                key={card.id}
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        opacity: 0,
                        x: motionCfg.x,
                        y: motionCfg.y,
                        rotate: motionCfg.rotate,
                        scale: 0.94,
                      }
                }
                whileInView={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  rotate: motionCfg.settleRotate,
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 24,
                  delay: index * 0.08,
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -6, rotate: 0 }}
                className={`flex h-full flex-col rounded-[22px] fest-border p-6 fest-shadow transition-shadow duration-200 hover:shadow-[7px_7px_0px_var(--ink)] ${CARD_BG_CLASSES[card.bgColor]}`}
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl fest-border bg-lime fest-shadow-sm">
                  <CardIcon name={card.iconName} />
                </div>

                <p className="mt-5 font-script text-xl font-bold">
                  {card.eyebrow}
                </p>

                <h3 className="mt-1 font-display text-xl font-black leading-tight">
                  {card.title}
                </h3>

                <p className="mt-3 text-sm font-medium leading-relaxed opacity-90">
                  {card.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
