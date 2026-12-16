/* Small display helpers shared by the dashboard cards (and the mock/logic files).
 * Rule of thumb: if two cards need the same lookup or formatting, it lives here, not in a component. */
import { balanceMinor } from "@/lib/account";
import { amountMinor } from "@/lib/transaction";
import { formatMoney } from "@/lib/budget";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/category";
import type {
  Account,
  BudgetStatus,
  Category,
  Period,
  Transaction,
} from "@/lib/types";

/* ---------- dates ---------- */
export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Number of days in the month. */
export const lastDayOf = (p: Period) =>
  new Date(Date.UTC(p.year, p.month, 0)).getUTCDate();

/** "Fri, Nov 20" */
export const longDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

/* ---------- categories ---------- */
export const categoryLookup = (categories: Category[]) =>
  new Map(categories.map((c) => [c.id, c]));

/** Icon, tone class and name for a category, with fallbacks for deleted or unknown ones. */
export function categoryVisual(category: Category | undefined) {
  return {
    Icon: CATEGORY_ICONS[category?.icon ?? "receipt"],
    tone: CATEGORY_COLORS[category?.color ?? "primary"].tone,
    name: category?.name ?? "Uncategorized",
  };
}

/* ---------- money direction ---------- */
/** "+₱1,866.67" for income, "-₱109.28" for expenses. */
export const signedAmount = (t: Transaction, currency: string) =>
  `${t.transactionType === "income" ? "+" : "-"}${formatMoney(amountMinor(t), currency)}`;

export const amountColor = (t: Transaction) =>
  t.transactionType === "income" ? "text-success" : "text-destructive";

/** Arrow direction and color for a change. `goodWhenUp` is false for expenses (rising is bad). */
export function deltaStyle(change: number, goodWhenUp = true) {
  const up = change >= 0;
  const good = goodWhenUp ? up : !up;
  return { up, good, color: good ? "text-success" : "text-destructive" };
}

/* ---------- budgets ---------- */
/** Progress bars never draw past 100%. */
export const clampPct = (pct: number) => Math.min(Math.max(pct, 0), 100);

const STATUS_INFO = {
  over: { tone: "tone-destructive", label: "Over budget" },
  near_limit: { tone: "tone-amber", label: "Near limit" },
} as const;

/** null while the budget is on track: the category's own color is used instead. */
export const budgetStatusInfo = (status: BudgetStatus) =>
  status === "on_track" ? null : STATUS_INFO[status];

/* ---------- accounts / bank card ---------- */
/** Open accounts of any currency, biggest balance first. */
export const activeAccounts = (accounts: Account[]) =>
  accounts
    .filter((a) => !a.archiveAt)
    .sort((a, b) => balanceMinor(b) - balanceMinor(a));
/** "•••• •••• •••• 4829", or all dots when the account has no last 4 digits. */
export const maskedCardNumber = (last4?: string | null) =>
  `•••• •••• •••• ${last4 && /^\d{4}$/.test(last4) ? last4 : "••••"}`;

export type Point = { x: number; y: number };

const f = (n: number) => n.toFixed(1);

/** Smooth curve through the points: cubic segments with horizontal tangents (no overshoot). */
export function smoothPath(points: Point[]) {
  return points
    .map((p, i) => {
      if (i === 0) return `M${f(p.x)} ${f(p.y)}`;
      const prev = points[i - 1];
      const mid = (prev.x + p.x) / 2;
      return `C${f(mid)} ${f(prev.y)}, ${f(mid)} ${f(p.y)}, ${f(p.x)} ${f(p.y)}`;
    })
    .join(" ");
}

/** 1, 2, 5 or 10 times a power of ten, rounded up from `x`. */
export const niceStep = (x: number) => {
  const pow = 10 ** Math.floor(Math.log10(x));
  const n = x / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
};

/** Axis labels: 1500 -> "1.5k". */
export const compactNumber = (v: number) =>
  Math.abs(v) >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v);

/** Round axis bounds and gridline values covering [min, max], always including 0. */
export function niceScale(min: number, max: number, count = 4) {
  const low = Math.min(0, min);
  const high = Math.max(max, 1);
  const step = niceStep((high - low) / count);
  const lo = Math.floor(low / step) * step;
  const hi = Math.ceil(high / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(v);
  return { lo, hi, ticks };
}

/* ---------- circles ---------- */
export const circumference = (r: number) => 2 * Math.PI * r;

/** Dash length and start offset of every donut segment, in the same order as `values`. */
export function donutLayout(values: number[], circ: number) {
  const total = values.reduce((a, b) => a + b, 0);
  let before = 0;
  return values.map((v) => {
    const len = total > 0 ? (v / total) * circ : 0;
    const seg = { len, offset: before };
    before += len;
    return seg;
  });
}

/** Whole days from `today` to `iso` (both YYYY-MM-DD). 0 = today. */
export const daysUntil = (today: string, iso: string) =>
  Math.round(
    (Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
      86_400_000,
  );
