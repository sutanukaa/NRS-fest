"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

function computeRemaining(targetMs: number): CountdownValues {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, ended: false };
}

interface CountdownTimerProps {
  targetIso?: string;
  label?: string;
}

export function CountdownTimer({
  targetIso = "2027-01-07T00:00:00+05:30",
  label = "COUNTDOWN TO JAN 7",
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<CountdownValues | null>(null);

  useEffect(() => {
    const targetMs = new Date(targetIso).getTime();
    if (Number.isNaN(targetMs)) return;

    const tick = () => setTimeLeft(computeRemaining(targetMs));
    const initialTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [targetIso]);

  const units = [
    { key: "DAYS", val: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--" },
    { key: "HRS", val: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--" },
    { key: "MIN", val: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--" },
    { key: "SEC", val: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <div className="mt-6 inline-block rounded-2xl fest-border bg-smolder p-3.5 fest-shadow-sm">
      <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-pink">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{timeLeft?.ended ? "FESTIVAL LIVE — JAN 7–11!" : label}</span>
      </p>

      <div className="mt-2 grid grid-cols-4 gap-2">
        {units.map((u) => (
          <div
            key={u.key}
            className="flex min-w-[54px] flex-col items-center rounded-xl fest-border bg-void px-2.5 py-1.5 text-center"
          >
            <span className="font-display text-lg font-black leading-none text-lime sm:text-xl">
              {u.val}
            </span>
            <span className="mt-1 text-[9px] font-extrabold tracking-wider text-chrome/80">
              {u.key}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
