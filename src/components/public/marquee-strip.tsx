"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import type { AccentColor, MarqueeItem } from "@/types/festival";

const TEXT_COLOR_MAP: Record<AccentColor, string> = {
  white: "text-white",
  cyan: "text-cyan",
  lime: "text-lime",
  pink: "text-pink",
  orange: "text-orange",
  violet: "text-violet",
  ink: "text-white",
};

interface MarqueeStripProps {
  items: MarqueeItem[];
}

function MarqueeTrack({
  items,
  prefix,
  reverse = false,
}: {
  items: MarqueeItem[];
  prefix: string;
  reverse?: boolean;
}) {
  const ordered = reverse ? [...items].reverse() : items;

  return (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {ordered.map((item, idx) => (
        <div key={`${prefix}-${item.id}`} className="flex items-center gap-6">
          <span
            className={`font-display text-xs font-extrabold uppercase tracking-widest sm:text-sm ${TEXT_COLOR_MAP[item.accent]}`}
          >
            {item.text}
          </span>
          <span
            aria-hidden="true"
            className={`inline-block text-sm font-black ${
              idx % 2 === 0 ? "text-orange" : "text-lime"
            }`}
          >
            ✦
          </span>
        </div>
      ))}
    </div>
  );
}

function KineticRow({
  items,
  baseVelocity,
  reverse = false,
}: {
  items: MarqueeItem[];
  baseVelocity: number;
  reverse?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isHoveredRef = useRef(false);
  const baseX = useMotionValue(0);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const velocityBoost = useTransform(smoothVelocity, [-2000, 0, 2000], [2.4, 0, 2.4]);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion || isHoveredRef.current) return;

    const clampedDelta = Math.min(delta, 50) / 1000;
    const speedMultiplier = 1 + Math.abs(velocityBoost.get());
    const moveBy = baseVelocity * speedMultiplier * clampedDelta;

    let next = baseX.get() + moveBy;
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  if (prefersReducedMotion) {
    return (
      <div className="flex overflow-x-auto whitespace-nowrap px-4">
        <MarqueeTrack items={items} prefix={reverse ? "r-static" : "f-static"} reverse={reverse} />
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
    >
      <motion.div
        style={{ x: xPercent }}
        className="flex w-max whitespace-nowrap will-change-transform"
      >
        <MarqueeTrack items={items} prefix={reverse ? "r-a" : "f-a"} reverse={reverse} />
        <MarqueeTrack items={items} prefix={reverse ? "r-b" : "f-b"} reverse={reverse} />
      </motion.div>
    </div>
  );
}

export function MarqueeStrip({ items }: MarqueeStripProps) {
  return (
    <div
      className="relative space-y-2.5 overflow-hidden border-y-[2.5px] border-chrome bg-smolder py-3.5"
      aria-label="Festival highlights ticker"
    >
      <KineticRow items={items} baseVelocity={-2.8} />
      <KineticRow items={items} baseVelocity={2.2} reverse />
    </div>
  );
}
