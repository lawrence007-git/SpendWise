"use client";

import { useLayoutEffect, useRef } from "react";
import { formatMoney } from "@/lib/budget";

// Counts from the previous amount to the new one, writing to the DOM so nothing re-renders
export function AnimatedMoney({
  valueMinor: minor,
  currency,
}: {
  valueMinor: number;
  currency: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const el = ref.current!;
    const write = (v: number) => {
      shown.current = v;
      el.textContent = formatMoney(Math.round(v), currency);
    };
    const from = shown.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return write(minor);

    write(from);
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(Math.max((now - start) / 500, 0), 1);
      write(from + (minor - from) * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [minor, currency]);

  return <span ref={ref} />;
}
