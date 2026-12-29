import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Sparkline } from "./Sparkline";
import { AnimatedMoney } from "./AnimateMoney";
import { deltaStyle } from "@/lib/dashboard-helpers";
import { cn } from "@/lib/utils";

type Props = {
  tone:
    | "tone-glow"
    | "tone-blue"
    | "tone-success"
    | "tone-destructive"
    | "tone-violet"; // full literals so Tailwind keeps them
  icon: LucideIcon;
  label: string;
  valueMinor: number;
  currency: string;
  trend: number[];
  change?: number; // % vs last month
  goodWhenUp?: boolean; // false for expenses: rising is bad
  caption?: ReactNode; // replaces the % line (used for the balance)
  delay?: number;
};

export function KpiCard({
  tone,
  icon: Icon,
  label,
  valueMinor,
  currency,
  trend,
  change,
  goodWhenUp = true,
  caption,
  delay,
}: Props) {
  const delta = deltaStyle(change ?? 0, goodWhenUp);
  const Arrow = delta.up ? ArrowUp : ArrowDown;

  return (
    <div
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      className={cn(
        tone,
        "relative min-w-0 overflow-hidden rounded-2xl border bg-card p-3 pb-14 sm:p-4 sm:pb-14 shadow-soft transition-colors hover:border-primary/40 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 fill-mode-both duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
      )}
    >
      <Sparkline
        values={trend}
        className="tone-text pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full opacity-60"
      />
      <div className="relative">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className="tone-icon grid h-8 w-8 place-items-center rounded-lg">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 break-words text-lg font-bold tracking-tight tabular-nums sm:text-2xl">
          <AnimatedMoney valueMinor={valueMinor} currency={currency} />
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-1 text-[11px] sm:text-xs">
          {caption ??
            (change === undefined ? (
              <span className="text-muted-foreground">
                No data for last month
              </span>
            ) : (
              <>
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-bold",
                    delta.color,
                  )}
                >
                  <Arrow className="h-3 w-3" aria-hidden="true" />
                  {Math.abs(change)}%
                </span>
                <span className="text-muted-foreground">vs last month</span>
              </>
            ))}
        </p>
      </div>
    </div>
  );
}
