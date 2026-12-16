import type { ReactNode } from "react";
import { circumference, donutLayout } from "@/lib/dashboard-helpers";

export type DonutSegment = { id: string; valueMinor: number; tone: string };

type Props = {
  segments: DonutSegment[];
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
  label: string; // accessible description; the legend carries the real data
  className?: string;
  children?: ReactNode; // centre content
};

const R = 44;
const C = circumference(R);
const GAP = 1.5;

/** Donut with hover/focus linking: the active segment grows, the rest dim. */
export function DonutChart({
  segments,
  activeId,
  onActiveChange,
  label,
  className,
  children,
}: Props) {
  const total = segments.reduce((s, x) => s + x.valueMinor, 0);
  const layout = donutLayout(
    segments.map((s) => s.valueMinor),
    C,
  );

  return (
    <div className={`relative ${className ?? "h-44 w-44"}`}>
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full -rotate-90"
        role="img"
        aria-label={label}
      >
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke="currentColor"
          strokeOpacity=".08"
          strokeWidth="18"
        />
        {total > 0 &&
          segments.map((s, i) => {
            const { len, offset } = layout[i];
            const active = activeId === s.id;
            return (
              <circle
                key={s.id}
                className={s.tone}
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke="var(--tone)"
                strokeWidth={active ? 21 : 18}
                strokeOpacity={activeId && !active ? 0.35 : 1}
                strokeDasharray={`${Math.max(len - GAP, 0)} ${C}`}
                strokeDashoffset={-offset}
                style={{ transition: "stroke-width .2s, stroke-opacity .2s" }}
                onPointerEnter={() => onActiveChange?.(s.id)}
                onPointerLeave={() => onActiveChange?.(null)}
              />
            );
          })}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        {children}
      </div>
    </div>
  );
}
