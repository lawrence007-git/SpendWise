"use client";

import { TrendingUp } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { formatMoney } from "@/lib/budget";
import { compactNumber, niceScale, smoothPath } from "@/lib/dashboard-helpers";
import type { TrendRow } from "@/lib/types";
import { ReportPanel } from "./ReportPanel";

type Props = { rows: TrendRow[]; currency: string };

const SERIES = [
  { key: "incomeMinor", label: "Income", tone: "tone-success", fill: true },
  {
    key: "expenseMinor",
    label: "Expenses",
    tone: "tone-destructive",
    fill: true,
  },
  { key: "netMinor", label: "Net Savings", tone: "tone-glow", fill: false },
] as const;

const L = 52,
  R = 20,
  T = 16,
  B = 30;

export function MonthlyTrendChart({ rows, currency }: Props) {
  const uid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [W, setWidth] = useState(640);

  // Draw at the real width so labels and dots keep their size
  useEffect(() => {
    if (!box) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.max(280, Math.round(entry.contentRect.width))),
    );
    ro.observe(box);
    return () => ro.disconnect();
  }, [box]);

  if (rows.every((r) => r.incomeMinor === 0 && r.expenseMinor === 0)) {
    return (
      <ReportPanel
        title="Monthly Trend"
        icon={TrendingUp}
        className="[&_h2]:text-base"
      >
        <p className="py-16 text-center text-sm text-muted-foreground">
          No transactions in this period yet.
        </p>
      </ReportPanel>
    );
  }

  const H = W < 480 ? 220 : 260;
  const PW = W - L - R;
  const PH = H - T - B;
  const last = rows.length - 1;
  const active = Math.min(hover ?? last, last);
  const row = rows[active];
  const vals = rows.flatMap((r) => SERIES.map((s) => r[s.key] / 100));
  const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals));
  const x = (i: number) => L + (last === 0 ? PW / 2 : (PW * i) / last);
  const y = (v: number) => T + PH - ((v - lo) / (hi - lo)) * PH;
  const colW = last === 0 ? PW : PW / last;

  return (
    <ReportPanel
      title="Monthly Trend"
      icon={TrendingUp}
      className="[&_h2]:text-base"
    >
      <div className="mb-2 flex flex-wrap justify-end gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className={`${s.tone} tone-dot h-2 w-2 rounded-full`} />
            {s.label}
          </span>
        ))}
      </div>

      <div
        ref={setBox}
        className="relative"
        onMouseLeave={() => setHover(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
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
                {compactNumber(v)}
              </text>
            </g>
          ))}

          {SERIES.map((s) => {
            const gid = `${uid}-${s.key}`;
            const d = smoothPath(
              rows.map((r, i) => ({ x: x(i), y: y(r[s.key] / 100) })),
            );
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
                            stopOpacity: 0.22,
                          }}
                        />
                        <stop
                          offset="1"
                          style={{ stopColor: "var(--tone)", stopOpacity: 0 }}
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
                  strokeDasharray={s.fill ? undefined : "5 4"}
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
            <g key={i}>
              <text
                x={x(i)}
                y={H - 8}
                textAnchor="middle"
                className="fill-muted-foreground text-[11px]"
              >
                {r.label}
              </text>
              <rect
                x={x(i) - colW / 2}
                y={T}
                width={colW}
                height={PH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onClick={() => setHover(i)}
              />
            </g>
          ))}
        </svg>

        <div
          className="pointer-events-none mt-3 w-full rounded-xl border bg-popover p-3 text-xs shadow-elevated sm:absolute sm:top-2 sm:mt-0 sm:w-44 sm:-translate-x-1/2"
          style={{
            left: `${Math.min(Math.max((x(active) / W) * 100, 16), 84)}%`,
          }}
        >
          <p className="mb-1.5 font-bold">
            {row.label} {row.year}
          </p>
          {SERIES.map((s) => (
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

      <table className="sr-only">
        <caption>Monthly income, expenses and net savings</caption>
        <thead>
          <tr>
            <th>Month</th>
            {SERIES.map((s) => (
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
              {SERIES.map((s) => (
                <td key={s.key}>{formatMoney(r[s.key], currency)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ReportPanel>
  );
}
