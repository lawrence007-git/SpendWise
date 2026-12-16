import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Sparkline } from "./Sparkline";
import { formatMoney } from "@/lib/budget";
import { deltaStyle } from "@/lib/dashboard-helpers";
import { cn } from "@/lib/utils";

type Props = {
  tone: "tone-blue" | "tone-success" | "tone-destructive" | "tone-violet"; // full literals so Tailwind keeps them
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
        "tone-surface relative animate-fade-up overflow-hidden rounded-2xl border p-4 shadow-soft transition-shadow hover:shadow-elevated",
      )}
    >
      <Sparkline
        values={trend}
        className="tone-text pointer-events-none absolute bottom-0 right-0 h-14 w-1/2 opacity-50"
      />
      <div className="relative">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className="tone-icon grid h-8 w-8 place-items-center rounded-lg">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-xl font-extrabold tabular-nums sm:text-2xl">
          {formatMoney(valueMinor, currency)}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-1 text-[11px] sm:text-xs">
          {caption ??
            (change === undefined ? (
              <span className="text-muted-foreground">No previous data</span>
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
