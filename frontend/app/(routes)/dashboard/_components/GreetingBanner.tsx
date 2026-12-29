"use client";

import { useUser } from "@clerk/nextjs";
import { greeting } from "@/lib/dashboard";

type Props = { hour: number | null; quote: string; subtitle: string };

/** Guilloché: the fine interwoven line work engraved on banknotes. */
function Rosette({
  className,
  rx,
  ry,
  lines,
}: {
  className: string;
  rx: number;
  ry: number;
  lines: number;
}) {
  return (
    <svg
      viewBox="-200 -200 400 400"
      className={`absolute inset-0 h-full w-full ${className}`}
    >
      <g fill="none" stroke="currentColor" strokeWidth=".6">
        {Array.from({ length: lines }, (_, i) => (
          <ellipse
            key={i}
            rx={rx}
            ry={ry}
            transform={`rotate(${(i * 180) / lines})`}
          />
        ))}
      </g>
    </svg>
  );
}

function daysLeft() {
  const now = new Date();
  const total = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const left = total - now.getDate();
  const month = now.toLocaleDateString("en-US", { month: "long" });
  return left === 0
    ? `Last day of ${month}`
    : `${left} ${left === 1 ? "day" : "days"} left in ${month}`;
}

export function GreetingBanner({ hour, quote, subtitle }: Props) {
  const { user } = useUser();
  const name = user?.username || user?.firstName;

  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-soft sm:p-8">
      <div
        className="pointer-events-none absolute -right-36 top-1/2 -z-10 text-primary h-[420px] w-[420px] -translate-y-1/2 opacity-15 sm:-right-16 sm:opacity-30"
        aria-hidden="true"
      >
        <Rosette className="animate-guilloche" rx={196} ry={76} lines={30} />
        <Rosette
          className="animate-guilloche-reverse"
          rx={132}
          ry={52}
          lines={24}
        />
      </div>

      <div className="max-w-xl">
        <h1 className="break-words font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
          {greeting(hour)}
          {name ? `, ${name}` : ""}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          {subtitle}
        </p>
        <p className="mt-6 text-sm text-muted-foreground">“{quote}”</p>
        {hour !== null && (
          <p className="mt-1 text-sm font-medium text-primary tabular-nums">
            {daysLeft()}
          </p>
        )}
      </div>
    </section>
  );
}
