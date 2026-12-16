import { balanceMinor, toMinor } from "@/lib/account";
import { periodKey } from "@/lib/budget";
import { lastDayOf } from "@/lib/dashboard-helpers";
import { changePct } from "@/lib/reports";
import type {
  Account,
  CalendarCell,
  Category,
  DashboardInsight,
  Period,
  ReportCategorySpend,
  Transaction,
} from "@/lib/types";

/* ---------- greeting ---------- */
export const greeting = (hour: number | null) =>
  hour === null
    ? "Hello"
    : hour < 12
      ? "Good morning"
      : hour < 18
        ? "Good afternoon"
        : "Good evening";

const QUOTES = [
  "Small steps today, big savings tomorrow.",
  "A budget is telling your money where to go.",
  "Do not save what is left; spend what is left after saving.",
  "Every peso you track is a peso you control.",
  "Consistency beats intensity, even with money.",
];
/** Same quote all day, a different one tomorrow. */
export const quoteFor = (today: string) =>
  QUOTES[Number(today.replaceAll("-", "")) % QUOTES.length];

/* ---------- Calendar ---------- */
/** "Nov 1 – Nov 30, 2026" */

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* ---------- balance ---------- */
export const totalBalanceMinor = (accounts: Account[], currency: string) =>
  accounts
    .filter((a) => !a.archiveAt && a.currency === currency)
    .reduce((sum, a) => sum + balanceMinor(a), 0);

/** Balance at the end of each month, walking back from today's balance through the monthly nets. */
export function balanceSeries(nowMinor: number, nets: number[]) {
  const out = new Array<number>(nets.length);
  let running = nowMinor;
  for (let i = nets.length - 1; i >= 0; i--) {
    out[i] = running;
    running -= nets[i];
  }
  return out;
}

/* ---------- calendar ---------- */
/** Full weeks (Sunday first), with the neighbouring months' days greyed out. */
export function buildCalendar(
  period: Period,
  transactions: Transaction[],
): CalendarCell[] {
  const marks = new Map<string, { income: boolean; expense: boolean }>();
  for (const t of transactions) {
    const m = marks.get(t.transactionDate) ?? { income: false, expense: false };
    if (t.transactionType === "income") m.income = true;
    else m.expense = true;
    marks.set(t.transactionDate, m);
  }

  const lead = new Date(Date.UTC(period.year, period.month - 1, 1)).getUTCDay();
  const total = Math.ceil((lead + lastDayOf(period)) / 7) * 7;

  return Array.from({ length: total }, (_, i) => {
    const d = new Date(Date.UTC(period.year, period.month - 1, 1 - lead + i));
    const iso = d.toISOString().slice(0, 10);
    const m = marks.get(iso);
    return {
      iso,
      day: d.getUTCDate(),
      inMonth: d.getUTCMonth() === period.month - 1,
      hasIncome: !!m?.income,
      hasExpense: !!m?.expense,
    };
  });
}

/** Today when it is inside the month, otherwise the month's latest activity. */
export function defaultDay(
  period: Period,
  today: string,
  transactions: Transaction[],
) {
  const prefix = periodKey(period);
  if (today.startsWith(prefix)) return today;
  const latest = transactions
    .map((t) => t.transactionDate)
    .sort()
    .at(-1);
  return latest ?? `${prefix}-01`;
}

/* ---------- insight: the category that grew the most vs the previous month ---------- */
export function buildInsight(
  current: ReportCategorySpend[],
  previous: ReportCategorySpend[],
  categories: Category[],
): DashboardInsight | null {
  if (current.length === 0) return null;
  const before = new Map(previous.map((s) => [s.categoryId, toMinor(s.spent)]));
  const names = new Map(categories.map((c) => [c.id, c.name]));

  let hasCurrentSpend = false;
  let best: { name: string; pct: number; delta: number } | null = null;

  for (const s of current) {
    if (!s.categoryId) continue;
    const now = toMinor(s.spent);
    if (now > 0) hasCurrentSpend = true;

    const prev = before.get(s.categoryId) ?? 0;
    const pct = changePct(now, prev);
    const delta = now - prev;

    if (pct !== undefined && delta > 0 && (!best || delta > best.delta)) {
      best = { name: names.get(s.categoryId) ?? "a category", pct, delta };
    }
  }

  if (!hasCurrentSpend) return null;

  if (best) {
    return {
      message: `You spent ${best.pct}% more on ${best.name} than in the previous month.`,
      tone: "tone-amber",
    };
  }

  return {
    message: "Spending is lower than last month in every category. Nice work.",
    tone: "tone-success",
  };
}
