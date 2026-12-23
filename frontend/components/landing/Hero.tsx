import Link from "next/link";
import { Button } from "@/components/ui/button";

// Sample split of monthly spending, in percent
const slices = [
  { size: 46, offset: 0, color: "var(--primary)" },
  { size: 31, offset: 46, color: "var(--primary-glow)" },
  { size: 23, offset: 77, color: "hsl(220 14% 34%)" },
];

const orbits = [
  { tilt: -18, delay: "0s" },
  { tilt: 16, delay: "-11s" },
];

const labels = [
  { text: "Accounts", at: "left-0 top-[18%]" },
  { text: "Budgets", at: "right-0 top-[30%]" },
  { text: "Reports", at: "bottom-[12%] left-[8%]" },
];

function MoneyOrbit() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[32rem]">
      <svg viewBox="0 0 520 520" className="size-full" aria-hidden>
        {orbits.map((o) => (
          <g
            key={o.tilt}
            transform={`translate(260 260) rotate(${o.tilt}) scale(1 .38)`}
          >
            <circle
              r="245"
              fill="none"
              stroke="var(--primary)"
              strokeOpacity=".3"
              vectorEffect="non-scaling-stroke"
            />
            <g className="orbit-dot" style={{ animationDelay: o.delay }}>
              <circle cx="245" r="8" fill="var(--primary-glow)" />
            </g>
          </g>
        ))}
        <circle
          cx="260"
          cy="260"
          r="150"
          fill="var(--background)"
          fillOpacity=".85"
        />
        {slices.map((s) => (
          <circle
            key={s.offset}
            cx="260"
            cy="260"
            r="138"
            fill="none"
            stroke={s.color}
            strokeWidth="14"
            pathLength="100"
            strokeDasharray={`${s.size - 1} ${101 - s.size}`}
            strokeDashoffset={-s.offset}
            transform="rotate(-90 260 260)"
          />
        ))}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <p className="text-sm text-muted-foreground">Sample month, net</p>
        <p className="font-display text-2xl font-bold tabular-nums sm:text-4xl">
          ₱16,269.50
        </p>
      </div>
      {labels.map((l) => (
        <span
          key={l.text}
          className={`absolute ${l.at} rounded-full border bg-card px-3 py-1 text-sm`}
        >
          {l.text}
        </span>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section
      id="top"
      className="relative -mt-[4.25rem] overflow-hidden pt-[4.25rem]"
    >
      <div
        className="landing-sky pointer-events-none absolute inset-0"
        aria-hidden
      />
      <div className="relative mx-auto grid min-h-[calc(100svh-4.25rem)] max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <h1 className="text-balance text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Know where every peso goes.
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground">
            Record income and expenses, set monthly budgets and see clear
            reports. No bank linking.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="press rounded-full">
              <Link href="/signup">Create free account</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="press rounded-full border"
            >
              <a href="#how-it-works">See how it works</a>
            </Button>
          </div>
        </div>
        <MoneyOrbit />
      </div>
    </section>
  );
}
