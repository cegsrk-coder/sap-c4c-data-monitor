"use client";

import { useEffect, useRef, useState } from "react";

const formatter = new Intl.NumberFormat("en-US");

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function AnimatedNumber({
  value,
  duration = 700,
  className,
}: {
  value: number | null;
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState<number | null>(value);
  const fromRef = useRef<number>(value ?? 0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (value == null) {
      setDisplay(null);
      fromRef.current = 0;
      return;
    }
    const from = fromRef.current ?? 0;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = easeOutCubic(t);
      const v = Math.round(from + (to - from) * eased);
      setDisplay(v);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  return (
    <span className={`num ${className ?? ""}`.trim()}>
      {display == null ? "—" : formatter.format(display)}
    </span>
  );
}
