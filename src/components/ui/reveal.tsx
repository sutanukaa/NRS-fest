"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className = "", delay = 0, y = 24 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

interface SparkleStarProps {
  className?: string;
  color?: string;
  size?: number;
}

export function SparkleStar({
  className = "",
  color = "var(--pink)",
  size = 34,
}: SparkleStarProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      animate={
        prefersReducedMotion
          ? undefined
          : {
              rotate: [-6, 8, -6],
              scale: [1, 1.08, 1],
            }
      }
      transition={{
        duration: 4.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <path
        d="M20 2L24.5 14.5L38 16L27 24L30 37L20 29L10 37L13 24L2 16L15.5 14.5L20 2Z"
        fill={color}
        stroke="#11111A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}
