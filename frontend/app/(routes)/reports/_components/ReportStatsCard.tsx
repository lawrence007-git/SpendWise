import { Info, type LucideIcon } from "lucide-react";
import { formatMoney } from "@/lib/budget";
import { cn } from "@/lib/utils";
import { ChangePill } from "./ChangePill";
import { Sparkline } from "./Sparklines";

type Props = {
  tone: "tone-destructive" | "tone-success"; // full literals so Tailwind keeps them
  icon: LucideIcon;
  label: string;
  hint: string;
  valueMinor: number;
  currency: string;
  change?: number;
  compare: string;
  goodWhenUp: boolean;
  trend: number[];
};

/** Total Expenses / Total Income card. */
export function ReportStatCard({
  tone,
  icon: Icon,
  label,
  hint,
  valueMinor,
  currency,
  change,
  compare,
  goodWhenUp,
  trend,
}: Props) {
  return (
    <div
      className={cn(
        tone,
        "tone-surface relative h-full min-h-44 animate-fade-up overflow-hidden rounded-2xl border p-5 shadow-soft",
      )}
    >
      <Sparkline
        values={trend}
        className="tone-text pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full opacity-40"
      />
      <div className="relative flex items-start gap-4">
        <div className="tone-icon grid h-14 w-14 shrink-0 place-items-center rounded-full">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            {label}
            <span title={hint}>
              <Info
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-label={hint}
              />
            </span>
          </p>
          <p className="truncate text-3xl font-extrabold tabular-nums">
            {formatMoney(valueMinor, currency)}
          </p>
          <div className="mt-2">
            <ChangePill
              change={change}
              compare={compare}
              goodWhenUp={goodWhenUp}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
