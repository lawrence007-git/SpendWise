"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatMoney } from "@/lib/budget";
import { niceScale, smoothPath } from "@/lib/dashboard-helpers";
import type { TrendRow } from "@/lib/types";

export type TrendSeries = {
  key: "incomeMinor" | "expenseMinor" | "netMinor";
  label: string;
  tone: string; // tone-* class
  fill?: boolean;
  dashed?: boolean;
};

type Props = {
  rows: TrendRow[];
  series: readonly TrendSeries[];
  currency: string;
  ariaLabel: string;
};

const axisLabel = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const L = 52,
  R = 20,
  T = 16,
  B = 30;

/** Multi-series smooth line chart with a hover tooltip. Plotting uses major units; tooltips use exact minor units. */
export function TrendChart({ rows, series, currency, ariaLabel }: Props) {
  const uid = useId().replace(/:/g, "");
  const last = rows.length - 1;
  const [hover, setHover] = useState<number | null>(null);

  // The chart is drawn at the container's real width, so labels keep their size on phones
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.max(280, Math.round(entry.contentRect.width))),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const W = width;
  const H = width < 480 ? 220 : 260;
  const PW = W - L - R;
  const PH = H - T - B;

  if (rows.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        No transactions in this period yet.
      </p>
    );
  }
  const active = Math.min(hover ?? last, last);

  const vals = rows.flatMap((r) => series.map((s) => r[s.key] / 100));
  const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals));

  const x = (i: number) => L + (rows.length === 1 ? PW / 2 : (PW * i) / last);
  const y = (v: number) => T + PH - ((v - lo) / (hi - lo)) * PH;

  const path = (key: TrendSeries["key"]) =>
    smoothPath(rows.map((r, i) => ({ x: x(i), y: y(r[key] / 100) })));

  const colW = rows.length === 1 ? PW : PW / last;
  const row = rows[active];

  return (
    <div>
      <div className="mb-2 flex flex-wrap justify-end gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className={`${s.tone} tone-dot h-2 w-2 rounded-full`} />
            {s.label}
          </span>
        ))}
      </div>

      <div
        ref={boxRef}
        className="relative"
        onMouseLeave={() => setHover(null)}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          role="img"
          aria-label={ariaLabel}
        >
          {ticks.map((v) => (
            <g key={v}>
              <line
                x1={L}
                x2={W - R}
                y1={y(v)}
                y2={y(v)}
                stroke="currentColor"
                strokeOpacity=".1"
              />
              <text
                x={L - 8}
                y={y(v) + 4}
                textAnchor="end"
                className="fill-muted-foreground text-[11px]"
              >
                {axisLabel.format(v)}
              </text>
            </g>
          ))}

          {series.map((s) => {
            const gid = `${uid}-${s.key}`;
            const d = path(s.key);
            return (
              <g key={s.key} className={s.tone}>
                {s.fill && (
                  <>
                    <defs>
                      <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0"
                          style={{
                            stopColor: "var(--tone)",
                            stopOpacity: ".22",
                          }}
                        />
                        <stop
                          offset="1"
                          style={{ stopColor: "var(--tone)", stopOpacity: "0" }}
                        />
                      </linearGradient>
                    </defs>
                    <path
                      d={`${d} L${x(last)} ${y(0)} L${x(0)} ${y(0)} Z`}
                      fill={`url(#${gid})`}
                    />
                  </>
                )}
                <path
                  d={d}
                  fill="none"
                  stroke="var(--tone)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={s.dashed ? "5 4" : undefined}
                />
                {rows.map((r, i) => (
                  <circle
                    key={i}
                    cx={x(i)}
                    cy={y(r[s.key] / 100)}
                    r={i === active ? 5 : 3}
                    fill={i === active ? "var(--card)" : "var(--tone)"}
                    stroke="var(--tone)"
                    strokeWidth="2"
                  />
                ))}
              </g>
            );
          })}

          <line
            x1={x(active)}
            x2={x(active)}
            y1={T}
            y2={T + PH}
            stroke="currentColor"
            strokeOpacity=".25"
            strokeDasharray="4 4"
          />

          {rows.map((r, i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[11px]"
            >
              {r.label}
            </text>
          ))}

          {rows.map((_, i) => (
            <rect
              key={i}
              x={x(i) - colW / 2}
              y={T}
              width={colW}
              height={PH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onClick={() => setHover(i)}
            />
          ))}
        </svg>

        <div
          className="pointer-events-none mt-3 w-full rounded-xl border bg-popover p-3 text-xs shadow-elevated sm:absolute sm:top-2 sm:mt-0 sm:left-[var(--tip)] sm:w-max sm:min-w-44 sm:[translate:calc(-1*var(--tip))_0]"
          style={
            { "--tip": `${(x(active) / W) * 100}%` } as React.CSSProperties
          }
        >
          <p className="mb-1.5 font-bold">
            {row.label} {row.year}
          </p>
          {series.map((s) => (
            <p
              key={s.key}
              className="flex items-center justify-between gap-2 py-0.5"
            >
              <span
                className={`${s.tone} flex items-center gap-1.5 text-muted-foreground`}
              >
                <span className="tone-dot h-1.5 w-1.5 rounded-full" />
                {s.label}
              </span>
              <span className="font-semibold tabular-nums">
                {formatMoney(row[s.key], currency)}
              </span>
            </p>
          ))}
        </div>
      </div>

      {/* Screen-reader version of the chart */}
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th>Month</th>
            {series.map((s) => (
              <th key={s.key}>{s.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.year}-${r.label}`}>
              <td>
                {r.label} {r.year}
              </td>
              {series.map((s) => (
                <td key={s.key}>{formatMoney(r[s.key], currency)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
