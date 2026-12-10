"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";

export type CursorState = "default" | "pointer" | "native";

interface ClickBurst {
  id: number;
  x: number;
  y: number;
}

function resolveCursorState(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) return "default";

  // Preserve native cursor for text inputs, selects, and editable elements
  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [data-cursor="native"]'
    )
  ) {
    return "native";
  }

  // Interactive elements switch to the Smiley pointer cursor
  if (
    target.closest(
      '[data-cursor="pointer"], a, button, [role="button"], label[for]'
    )
  ) {
    return "pointer";
  }

  return "default";
}

function SmileyCursorSvg({ isPressed }: { isPressed: boolean }) {
  return (
    <motion.svg
      width="38"
      height="38"
      viewBox="0 0 40 40"
      fill="none"
      animate={{
        rotate: isPressed ? -10 : 4,
        scale: isPressed ? 0.88 : 1,
      }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      className="drop-shadow-[2px_2px_0px_#11111A]"
    >
      {/* Playful yellow circle with thick near-black outline */}
      <circle
        cx="20"
        cy="20"
        r="16.5"
        fill="#FFE135"
        stroke="#11111A"
        strokeWidth="3"
      />
      {/* Left eye */}
      <circle cx="14.5" cy="16" r="2.2" fill="#11111A" />
      {/* Right winking eye (cheeky wink) */}
      <motion.path
        d="M22.5 16.2C23.5 14.5 26 14.5 27.2 16.2"
        stroke="#11111A"
        strokeWidth="2.6"
        strokeLinecap="round"
        initial={{ pathLength: 0.4, scaleY: 1 }}
        animate={{ pathLength: 1, scaleY: [1, 0.75, 1] }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      />
      {/* Cheeky grin */}
      <path
        d="M12.5 22.5C14.2 26.8 25.8 26.8 27.5 22.5"
        stroke="#11111A"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Subtle rosy cheek accent */}
      <circle cx="11.5" cy="21" r="1.8" fill="#FF1F7A" opacity="0.7" />
    </motion.svg>
  );
}

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorState, setCursorState] = useState<CursorState>("default");
  const [isPressed, setIsPressed] = useState(false);
  const [bursts, setBursts] = useState<ClickBurst[]>([]);

  const stateRef = useRef<CursorState>("default");
  const burstIdRef = useRef(0);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Primary cursor: crisp, responsive tracking
  const cursorX = useSpring(mouseX, { stiffness: 680, damping: 40, mass: 0.3 });
  const cursorY = useSpring(mouseY, { stiffness: 680, damping: 40, mass: 0.3 });

  // Secondary soft trailing element for depth
  const trailX = useSpring(mouseX, { stiffness: 210, damping: 28, mass: 0.6 });
  const trailY = useSpring(mouseY, { stiffness: 210, damping: 28, mass: 0.6 });

  // Enable only on hover + fine pointer devices when reduced-motion is off
  useEffect(() => {
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      const canActivate = pointerQuery.matches && !motionQuery.matches;
      setEnabled(canActivate);
      if (!canActivate) {
        document.documentElement.removeAttribute("data-custom-cursor");
      }
    };

    update();
    pointerQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);

    return () => {
      pointerQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
      document.documentElement.removeAttribute("data-custom-cursor");
    };
  }, []);

  // Toggle safe scoped cursor:none attribute only while custom cursor is active
  useEffect(() => {
    if (enabled && visible && cursorState !== "native") {
      document.documentElement.setAttribute("data-custom-cursor", "active");
    } else {
      document.documentElement.removeAttribute("data-custom-cursor");
    }
  }, [enabled, visible, cursorState]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") {
        setVisible(false);
        return;
      }

      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const nextState = resolveCursorState(e.target);
      if (nextState !== stateRef.current) {
        stateRef.current = nextState;
        setCursorState(nextState);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      setIsPressed(true);

      if (stateRef.current !== "native") {
        const id = ++burstIdRef.current;
        setBursts((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
        window.setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b.id !== id));
        }, 360);
      }
    };

    const handlePointerUp = () => setIsPressed(false);
    const handlePointerLeave = () => {
      setVisible(false);
      setIsPressed(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const isPointer = cursorState === "pointer";
  const showCustom = visible && cursorState !== "native";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Click starburst burst */}
      <AnimatePresence>
        {bursts.map((burst) => (
          <motion.div
            key={burst.id}
            initial={{ scale: 0.4, opacity: 0.95, rotate: 0 }}
            animate={{ scale: 1.9, opacity: 0, rotate: 24 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: burst.x,
              top: burst.y,
              translateX: "-50%",
              translateY: "-50%",
            }}
            className="pointer-events-none fixed h-9 w-9"
          >
            <svg viewBox="0 0 36 36" fill="none" className="h-full w-full">
              <path
                d="M18 2L21.5 11.5L31 10L24 17.5L31 25L21.5 23.5L18 33L14.5 23.5L5 25L12 17.5L5 10L14.5 11.5L18 2Z"
                fill="none"
                stroke="#FF1F7A"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Secondary soft trailing element for depth */}
      <motion.div
        style={{
          x: trailX,
          y: trailY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: showCustom ? 0.7 : 0,
          scale: isPressed ? 0.8 : isPointer ? 1.3 : 1,
        }}
        transition={{ duration: 0.18 }}
        className="pointer-events-none fixed left-0 top-0 h-8 w-8 rounded-full border-2 border-pink/60 bg-cyan/20"
      />

      {/* Primary cursor: Starburst (default) <-> Smiley (pointer) at exact same position */}
      <motion.div
        style={{
          x: cursorX,
          y: cursorY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: showCustom ? 1 : 0,
        }}
        transition={{ duration: 0.12 }}
        className="pointer-events-none fixed left-0 top-0 flex items-center justify-center"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isPointer ? (
            <motion.div
              key="smiley"
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: 1.05, opacity: 1 }}
              exit={{ scale: 0.65, opacity: 0 }}
              transition={{ type: "spring", stiffness: 520, damping: 28 }}
            >
              <SmileyCursorSvg isPressed={isPressed} />
            </motion.div>
          ) : (
            <motion.div
              key="starburst"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: isPressed ? 0.86 : 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: "spring", stiffness: 520, damping: 28 }}
            >
              <motion.svg
                width="28"
                height="28"
                viewBox="0 0 32 32"
                fill="none"
                animate={{ rotate: isPressed ? -18 : 6 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="drop-shadow-[1.5px_1.5px_0px_#11111A]"
              >
                <path
                  d="M16 2L19.6 11.2L29.5 10.2L22.2 17L27.2 26.2L17.6 22.4L13.5 30.5L11.8 20.8L2.5 19.6L10.6 13.8L7.2 4.8L16 10.4L16 2Z"
                  fill="#D2FF00"
                  stroke="#11111A"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </motion.svg>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
