import { formatMoney } from "@/lib/budget";
import { AnimatedMoney } from "./AnimateMoney";
import { maskedCardNumber } from "@/lib/dashboard-helpers";

type Props = {
  label: string; // "Total balance" or the account name
  kind: string; // "3 accounts", "Bank", "Cash"...
  balanceMinor: number;
  currency: string;
  last4?: string | null;
  holder: string;
};

/** Purely visual payment-card look. No card network branding: the wordmark is SpendWise's own. */
export function BankCard({
  label,
  kind,
  balanceMinor,
  currency,
  last4,
  holder,
}: Props) {
  return (
    <div
      role="group"
      aria-label={`${label}, ${formatMoney(balanceMinor, currency)}`}
      className="relative flex min-h-48 w-full max-w-sm flex-col justify-between overflow-hidden rounded-2xl auth-dark-surface p-5 shadow-elevated transition-[transform,border-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:border-teal-400/50 hover:shadow-[0_20px_40px_-18px_rgba(2,6,23,0.85),0_0_0_1px_rgba(45,212,191,0.18)] min-[400px]:aspect-[1.586/1]"
    >
      <div className="relative flex items-start justify-between">
        {/* chip */}
        <svg viewBox="0 0 44 34" className="h-8 w-10" aria-hidden="true">
          <rect
            x="1"
            y="1"
            width="42"
            height="32"
            rx="6"
            fill="hsl(42 85% 62%)"
            stroke="hsl(36 70% 40%)"
            strokeWidth="1.5"
          />
          <path
            d="M1 12h42M1 22h42M15 1v32M29 1v32"
            stroke="hsl(36 70% 40%)"
            strokeWidth="1.2"
            fill="none"
          />
          <rect
            x="15"
            y="12"
            width="14"
            height="10"
            rx="2"
            fill="hsl(42 90% 70%)"
            stroke="hsl(36 70% 40%)"
            strokeWidth="1.2"
          />
        </svg>
        {/* contactless */}
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 text-white/90"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M8 8a6 6 0 0 1 0 8" />
          <path d="M12 5a10 10 0 0 1 0 14" />
          <path d="M16 2a14 14 0 0 1 0 20" />
        </svg>
      </div>

      <div className="relative">
        <p className="flex items-center justify-between text-[11px] uppercase tracking-widest text-white/80">
          <span className="truncate">{label}</span>
          <span className="ml-2 shrink-0">{kind}</span>
        </p>
        <p className="mt-0.5 text-2xl font-extrabold min-[400px]:text-3xl tabular-nums drop-shadow-sm">
          <AnimatedMoney valueMinor={balanceMinor} currency={currency} />
        </p>
        <p className="mt-2 font-mono text-sm tracking-[0.2em] text-white/90">
          {maskedCardNumber(last4)}
        </p>
      </div>

      <div className="relative flex items-end justify-between gap-3">
        <p className="min-w-0 truncate text-xs font-semibold uppercase tracking-wider text-white/90">
          {holder}
        </p>
        <p className="shrink-0 text-lg font-extrabold italic tracking-tight">
          SpendWise
        </p>
      </div>
    </div>
  );
}
