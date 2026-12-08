import { Info, TrendingUp } from "lucide-react";
import { formatMoney } from "@/lib/budget";
import { ChangePill } from "./ChangePill";
import { Sparkline } from "./Sparklines";

type Props = {
  netMinor: number;
  change?: number;
  compare: string;
  currency: string;
  trend: number[]; // net per month, for the sparkline
};

/** Hero card: the main number of the page. Dark teal in both themes, like the auth visual. */
export function NetCashFlowCard({
  netMinor,
  change,
  compare,
  currency,
  trend,
}: Props) {
  return (
    <div className="auth-visual-surface relative h-full min-h-44 animate-fade-up overflow-hidden rounded-2xl p-5 shadow-elevated">
      <Sparkline
        values={trend}
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/5 text-primary-glow/80"
      />
      <div className="relative">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-current/15">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </span>
          Net Cash Flow
          <span title="Income minus expenses for the selected range">
            <Info
              className="h-3.5 w-3.5 opacity-70"
              aria-label="About net cash flow"
            />
          </span>
        </p>
        <p className="mt-3 text-4xl font-extrabold tabular-nums">
          {formatMoney(netMinor, currency)}
        </p>
        <div className="mt-3">
          <ChangePill change={change} compare={compare} onDark />
        </div>
      </div>
    </div>
  );
}
