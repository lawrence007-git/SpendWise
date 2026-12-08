"use client";

import { BarChart3 } from "lucide-react";
import { useId, useState } from "react";
import { formatMoney } from "@/lib/budget";
import type { TrendRow } from "@/lib/types";
import { ReportPanel } from "./ReportPanel";

type Props = { rows: TrendRow[]; currency: string };

const W = 640,
  H = 260,
  L = 52,
  R = 20,
  T = 16,
  B = 30;
const PW = W - L - R,
  PH = H - T - B;

const SERIES = [
  { key: "incomeMinor", label: "Income", tone: "tone-success", fill: true },
  { key: "expenseMinor", label: "Expenses", tone: "tone-blue", fill: true },
  { key: "netMinor", label: "Net Savings", tone: "tone-glow", fill: false },
] as const;

const niceStep = (x: number) => {
  const pow = 10 ** Math.floor(Math.log10(x));
  const n = x / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
};
const compact = (v: number) =>
  Math.abs(v) >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v);

export function MonthlyTrendChart({ rows, currency }: Props) {
  const uid = useId().replace(/:/g, "");
  const last = rows.length - 1;
  const [hover, setHover] = useState<number | null>(null);
  const active = Math.min(hover ?? last, last);

  const empty = rows.every((r) => r.incomeMinor === 0 && r.expenseMinor === 0);
  if (rows.length === 0 || empty) {
    return (
      <ReportPanel title="Monthly Trend" icon={BarChart3}>
        <p className="py-16 text-center text-sm text-muted-foreground">
          No transactions in this period yet.
        </p>
      </ReportPanel>
    );
  }

  // Plotting only: major units. Exact totals are formatted from minor units.
  const vals = rows.flatMap((r) => [
    r.incomeMinor / 100,
    r.expenseMinor / 100,
    r.netMinor / 100,
  ]);
  const maxV = Math.max(...vals, 1);
  const minV = Math.min(0, ...vals);
  const step = niceStep((maxV - minV) / 4);
  const lo = Math.floor(minV / step) * step;
  const hi = Math.ceil(maxV / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(v);

  const x = (i: number) => L + (rows.length === 1 ? PW / 2 : (PW * i) / last);
  const y = (v: number) => T + PH - ((v - lo) / (hi - lo)) * PH;

  const path = (key: (typeof SERIES)[number]["key"]) =>
    rows
      .map((r, i) => {
        const px = x(i).toFixed(1);
        const py = y(r[key] / 100).toFixed(1);
        if (i === 0) return `M${px} ${py}`;
        const mid = ((x(i - 1) + x(i)) / 2).toFixed(1);
        return `C${mid} ${y(rows[i - 1][key] / 100).toFixed(1)}, ${mid} ${py}, ${px} ${py}`;
      })
      .join(" ");

  const colW = rows.length === 1 ? PW : PW / last;
  const row = rows[active];

  return (
    <ReportPanel title="Monthly Trend" icon={BarChart3}>
      <div className="mb-2 flex flex-wrap justify-end gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className={`${s.tone} tone-dot h-2 w-2 rounded-full`} />
            {s.label}
          </span>
        ))}
      </div>

      <div className="relative" onMouseLeave={() => setHover(null)}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          role="img"
          aria-label="Monthly income, expenses and net savings"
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
                {compact(v)}
              </text>
            </g>
          ))}

          {SERIES.map((s) => {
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

          {/* hover targets, one column per month */}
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
          className="pointer-events-none absolute top-2 w-44 -translate-x-1/2 rounded-xl border bg-popover p-3 text-xs shadow-elevated"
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

      {/* Screen-reader version of the chart */}
      <table className="sr-only">
        <caption>Monthly income, expenses and net savings</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>Income</th>
            <th>Expenses</th>
            <th>Net savings</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.year}-${r.label}`}>
              <td>
                {r.label} {r.year}
              </td>
              <td>{formatMoney(r.incomeMinor, currency)}</td>
              <td>{formatMoney(r.expenseMinor, currency)}</td>
              <td>{formatMoney(r.netMinor, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ReportPanel>
  );
}
