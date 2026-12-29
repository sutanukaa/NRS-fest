import type { ReactNode } from "react";

type BadgeVariant = "ink" | "lime" | "pink" | "cyan" | "orange" | "violet" | "white";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  ink: "bg-smolder text-chrome",
  lime: "bg-lime text-void",
  pink: "bg-pink text-chrome",
  cyan: "bg-cyan text-void",
  orange: "bg-orange text-void",
  violet: "bg-violet text-chrome",
  white: "bg-smolder text-chrome",
};

interface StickerBadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
  tilt?: "none" | "left" | "right";
}

export function StickerBadge({
  children,
  variant = "ink",
  className = "",
  tilt = "none",
}: StickerBadgeProps) {
  const tiltClass =
    tilt === "left" ? "-rotate-2" : tilt === "right" ? "rotate-2" : "";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full fest-border px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider fest-shadow-sm ${BADGE_CLASSES[variant]} ${tiltClass} ${className}`}
    >
      {children}
    </span>
  );
}

interface FestLogoMarkProps {
  size?: number;
  className?: string;
}

export function FestLogoMark({ size = 40, className = "" }: FestLogoMarkProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-lime fest-border fest-shadow-sm ${className}`}
      aria-hidden="true"
    >
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3V21M8 7C8 5.5 9.8 4.5 12 4.5C14.2 4.5 16 5.5 16 7C16 9 12 9.5 12 12C12 14.5 16 15 16 17C16 18.5 14.2 19.5 12 19.5C9.8 19.5 8 18.5 8 17"
          stroke="#09060e"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="12" cy="3.5" r="1.5" fill="#ff2a55" />
      </svg>
    </div>
  );
}
