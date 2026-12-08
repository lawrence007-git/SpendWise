import { useId } from "react";

type Props = { values: number[]; className?: string };

/** Smooth line + soft area in the current text color. Decorative only. */
export function Sparkline({ values, className }: Props) {
  const id = useId().replace(/:/g, "");
  if (values.length < 2) return null;

  const W = 100,
    H = 40,
    pad = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const x = (i: number) => (W * i) / (values.length - 1);
  const y = (v: number) => H - pad - ((v - min) / range) * (H - pad * 2);

  const line = values
    .map((v, i) => {
      if (i === 0) return `M${x(0).toFixed(1)} ${y(v).toFixed(1)}`;
      const mid = (x(i - 1) + x(i)) / 2;
      return `C${mid.toFixed(1)} ${y(values[i - 1]).toFixed(1)}, ${mid.toFixed(1)} ${y(v).toFixed(1)}, ${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity=".35" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${W} ${H} L0 ${H} Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
