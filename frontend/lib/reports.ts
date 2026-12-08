import { toMinor } from "@/lib/account";
import { MONTHS, formatMoney, shiftPeriod } from "@/lib/budget";
import { CATEGORY_COLORS } from "@/lib/category";
import type {
  BreakdownItem,
  BudgetStatus,
  Category,
  Period,
  ReportCategorySpend,
  ReportFilters,
  ReportInsight,
  ReportRange,
  ReportTotals,
  ReportTrendPoint,
  Transaction,
  TrendRow,
  TxAccount,
} from "@/lib/types";

/* ---------- ranges ---------- */
export const RANGE_OPTIONS: {
  value: ReportRange;
  label: string;
  compare: string; // "vs ..." text
}[] = [
  { value: "this_month", label: "This Month", compare: "last month" },
  { value: "last_month", label: "Last Month", compare: "the month before" },
  {
    value: "last_3_months",
    label: "Last 3 Months",
    compare: "the previous 3 months",
  },
  { value: "this_year", label: "This Year", compare: "last year" },
];

export const compareLabel = (r: ReportRange) =>
  RANGE_OPTIONS.find((o) => o.value === r)?.compare ?? "the previous period";

const pad = (n: number) => String(n).padStart(2, "0");

/** `months` whole calendar months starting at `start`: { from, to } as YYYY-MM-DD. */
const span = (start: Period, months: number) => {
  const end = shiftPeriod(start, months - 1);
  const lastDay = new Date(Date.UTC(end.year, end.month, 0)).getUTCDate();
  return {
    from: `${start.year}-${pad(start.month)}-01`,
    to: `${end.year}-${pad(end.month)}-${pad(lastDay)}`,
  };
};

/** The selected range and the equally long range right before it (for "vs last ..."). */
export function rangeBounds(range: ReportRange, today: Period) {
  const months = range === "last_3_months" ? 3 : range === "this_year" ? 12 : 1;
  const start: Period =
    range === "this_year"
      ? { year: today.year, month: 1 }
      : range === "last_month"
        ? shiftPeriod(today, -1)
        : range === "last_3_months"
          ? shiftPeriod(today, -2)
          : today;

  const current = span(start, months);
  const period: Period = {
    year: Number(current.from.slice(0, 4)),
    month: Number(current.from.slice(5, 7)),
  };
  return {
    current,
    period,
    previous: span(shiftPeriod(start, -months), months),
  };
}

export function budgetPeriodFor(to: string, today: Period): Period {
  const end: Period = {
    year: Number(to.slice(0, 4)),
    month: Number(to.slice(5, 7)),
  };
  return end.year * 12 + end.month > today.year * 12 + today.month
    ? today
    : end;
}

export function trendQuery(
  filters: ReportFilters,
  thatPeriod: Period,
  to: string,
) {
  const { year, month } = shiftPeriod(thatPeriod, -5);
  const q = new URLSearchParams({
    from: `${year}-${pad(month)}-01`,
    to,
  });
  if (filters.accountId !== "all") q.set("accountId", filters.accountId);
  return q.toString();
}

export function reportQueries(filters: ReportFilters, today: Period) {
  const { current, previous, period } = rangeBounds(filters.range, today);
  const build = (r: { from: string; to: string }) => {
    const q = new URLSearchParams(r);
    if (filters.accountId !== "all") q.set("accountId", filters.accountId);
    return q.toString();
  };
  return {
    current: build(current),
    previous: build(previous),
    trend: trendQuery(filters, period, current.to),
    budgetPeriod: budgetPeriodFor(current.to, today),
  };
}

/* ---------- totals and change ---------- */
export const totalsMinor = (t: ReportTotals) => ({
  income: toMinor(t.income),
  expense: toMinor(t.expense),
  net: toMinor(t.net),
});

/** % change with one decimal. undefined when there is nothing to compare. */
export const changePct = (current: number, previous: number) =>
  previous === 0
    ? undefined
    : Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10;

export const formatChange = (c: number) => `${c >= 0 ? "+" : ""}${c}%`;

/* ---------- trend ---------- */
export const trendRows = (points: ReportTrendPoint[]): TrendRow[] =>
  points.map((p) => {
    const incomeMinor = toMinor(p.income);
    const expenseMinor = toMinor(p.expense);
    return {
      label: MONTHS[p.periodMonth - 1].slice(0, 3),
      year: p.periodYear,
      incomeMinor,
      expenseMinor,
      netMinor: incomeMinor - expenseMinor,
    };
  });

/* ---------- spending breakdown: top N categories, the rest rolled into "Others" ---------- */
export function buildBreakdown(
  spend: ReportCategorySpend[],
  categories: Category[],
  topN = 4,
): { items: BreakdownItem[]; totalMinor: number } {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const known = spend
    .flatMap((s) => {
      if (!s.categoryId) return [];
      const category = byId.get(s.categoryId);
      const spentMinor = toMinor(s.spent);
      return category && spentMinor > 0 ? [{ category, spentMinor }] : [];
    })
    .sort((a, b) => b.spentMinor - a.spentMinor);

  const totalMinor = spend.reduce((sum, s) => sum + toMinor(s.spent), 0);
  const pct = (m: number) =>
    totalMinor > 0 ? Math.round((m * 1000) / totalMinor) / 10 : 0;

  const top = known.slice(0, topN);
  const items: BreakdownItem[] = top.map(({ category, spentMinor }) => ({
    id: category.id,
    name: category.name,
    icon: category.icon,
    tone: CATEGORY_COLORS[category.color].tone,
    spentMinor,
    pct: pct(spentMinor),
  }));

  // Smaller categories and spending whose category was deleted both land here
  const othersMinor = totalMinor - top.reduce((s, t) => s + t.spentMinor, 0);
  if (othersMinor > 0) {
    items.push({
      id: "others",
      name: "Others",
      icon: "receipt",
      tone: "tone-violet",
      spentMinor: othersMinor,
      pct: pct(othersMinor),
    });
  }
  return { items, totalMinor };
}

/* ---------- key insights ---------- */
export function buildInsights(o: {
  incomeMinor: number;
  netMinor: number;
  expenseChange?: number;
  compare: string;
  budgetPct: number;
  budgetStatus: BudgetStatus;
  hasBudgets: boolean;
  currency: string;
}): ReportInsight[] {
  const out: ReportInsight[] = [];

  if (o.expenseChange !== undefined && o.expenseChange !== 0) {
    const up = o.expenseChange > 0;
    out.push({
      id: "expense-change",
      icon: "trend",
      tone: up ? "tone-destructive" : "tone-success",
      title: `Your expenses are ${Math.abs(o.expenseChange)}% ${up ? "higher" : "lower"} than ${o.compare}.`,
      note: up ? "Consider reviewing non-essential spending." : "Nice work.",
    });
  }

  if (o.netMinor > 0 && o.incomeMinor > 0) {
    const share = Math.round((o.netMinor / o.incomeMinor) * 100);
    out.push({
      id: "savings",
      icon: "savings",
      tone: "tone-success",
      title: `You saved ${formatMoney(o.netMinor, o.currency)} in this period!`,
      note: `That's ${share}% of your income.`,
    });
  } else if (o.netMinor < 0) {
    out.push({
      id: "savings",
      icon: "savings",
      tone: "tone-destructive",
      title: `You spent ${formatMoney(Math.abs(o.netMinor), o.currency)} more than you earned.`,
      note: "Check your largest categories for room to cut back.",
    });
  }

  if (o.hasBudgets) {
    const over = o.budgetStatus === "over";
    out.push({
      id: "budget",
      icon: "budget",
      tone: over
        ? "tone-destructive"
        : o.budgetStatus === "near_limit"
          ? "tone-amber"
          : "tone-primary",
      title: over
        ? `You've used ${o.budgetPct}% of your monthly budget.`
        : `You're ${o.budgetPct}% through your monthly budget.`,
      note: over
        ? "You're over budget. Review your limits."
        : o.budgetStatus === "near_limit"
          ? "You're close to your limit."
          : "Keep it up!",
    });
  }
  return out;
}

/* ---------- CSV export ---------- */
/** Quote when needed, and neutralize spreadsheet formulas (=, +, -, @) in text cells. */
const csvCell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function buildTransactionsCsv(
  transactions: Transaction[],
  categories: Category[],
  accounts: TxAccount[],
) {
  const cat = new Map(categories.map((c) => [c.id, c.name]));
  const acc = new Map(accounts.map((a) => [a.id, a.name]));
  const header = [
    "Date",
    "Type",
    "Account",
    "Category",
    "Description",
    "Amount",
    "Currency",
    "Notes",
  ];
  const rows = transactions.map((t) =>
    [
      t.transactionDate,
      t.transactionType,
      acc.get(t.accountId) ?? "",
      t.categoryId
        ? (cat.get(t.categoryId) ?? "Uncategorized")
        : "Uncategorized",
      t.description,
      t.amount, // unsigned decimal string; the Type column says the direction
      t.currency,
      t.notes ?? "",
    ].map(csvCell),
  );
  return [header, ...rows].map((r) => r.join(",")).join("\r\n");
}

export const csvFilename = (b: { from: string; to: string }) =>
  `spendwise-transactions-${b.from}_to_${b.to}.csv`;

/** Browser only. The BOM makes Excel read the file as UTF-8 (₱ and accents). */
export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
