import { fromMinor, periodKey, shiftPeriod } from "@/lib/budget";
import { lastDayOf, pad2 } from "@/lib/dashboard-helpers";
import type {
  Account,
  Budget,
  BudgetSpend,
  Category,
  CategoryColor,
  CategoryIcon,
  DashboardData,
  Period,
  ReportCategorySpend,
  ReportTotals,
  ReportTrendPoint,
  Transaction,
  DuePayment,
  TxType,
} from "@/lib/types";

const CURRENCY = "PHP";
const BASE: Period = { month: 11, year: 2026 }; // the numbers below are Nov 2026 (centavos)

const cat = (
  id: string,
  name: string,
  transactionType: TxType,
  color: CategoryColor,
  icon: CategoryIcon,
): Category => ({ id, name, transactionType, color, icon, archiveAt: null });

const CATEGORIES: Category[] = [
  cat("c-food", "Food & Dining", "expense", "blue", "utensils"),
  cat("c-shopping", "Shopping", "expense", "amber", "cart"),
  cat("c-transport", "Transport", "expense", "success", "car"),
  cat("c-bills", "Bills & Utilities", "expense", "pink", "zap"),
  cat("c-health", "Health", "expense", "primary", "heart"),
  cat("c-fun", "Entertainment", "expense", "violet", "music"),
  cat("c-salary", "Salary", "income", "success", "briefcase"),
  cat("c-freelance", "Freelance", "income", "glow", "laptop"),
];

const ACCOUNTS: Account[] = [
  {
    id: "a-cash",
    name: "Cash Account",
    accountType: "cash",
    balance: "1250.00",
    openingBalance: "500.00",
    currency: CURRENCY,
    tone: "success",
    archiveAt: null,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "a-bank",
    name: "Savings Account",
    accountType: "bank",
    balance: "3600.00",
    openingBalance: "1000.00",
    currency: CURRENCY,
    tone: "primary",
    last4: "4829",
    archiveAt: null,
    createdAt: "2026-01-01T00:00:00Z",
  },
];

/* ---- base month, in centavos. Expenses add up to 3,120.50 ---- */
const SPEND_NOW: [string, number][] = [
  ["c-food", 92000],
  ["c-shopping", 78050],
  ["c-transport", 52000],
  ["c-bills", 47000],
  ["c-health", 25000],
  ["c-fun", 18000],
];
const SPEND_PREV: [string, number][] = [
  ["c-food", 77966],
  ["c-shopping", 76000],
  ["c-transport", 56000],
  ["c-bills", 47000],
  ["c-health", 24000],
  ["c-fun", 13400],
];
const INCOME_NOW = 520000;
const INCOME_PREV = 481500;
// the four months before "previous", used for the trend line only
const TREND_OLDER: { income: number; expense: number }[] = [
  { income: 270000, expense: 205000 },
  { income: 330000, expense: 270000 },
  { income: 380000, expense: 300000 },
  { income: 350000, expense: 260000 },
];

/* A deterministic wobble (0.92 to 1.08) per month; exactly 1 for the base month. */
const idx = (p: Period) => p.year * 12 + p.month;
function factor(p: Period) {
  const r = ((((idx(p) - idx(BASE)) * 7) % 11) + 11) % 11;
  return 1 + (r > 5 ? r - 11 : r) / 60;
}

const dec = (minor: number) => fromMinor(minor);
const sum = (xs: [string, number][]) => xs.reduce((s, [, m]) => s + m, 0);
const scaled = (xs: [string, number][], f: number): [string, number][] =>
  xs.map(([id, m]) => [id, Math.round(m * f)]);
const spendRows = (xs: [string, number][]): ReportCategorySpend[] =>
  xs.map(([categoryId, m]) => ({ categoryId, spent: dec(m) }));

/* ---- turn a category total into a few believable transactions ---- */
type Tpl = { day: number; desc: string; w: number; acc: "a-cash" | "a-bank" };
const t = (
  day: number,
  desc: string,
  w: number,
  acc: Tpl["acc"] = "a-bank",
): Tpl => ({ day, desc, w, acc });

const TEMPLATES: Record<string, Tpl[]> = {
  "c-food": [
    t(2, "Grocery Store", 28),
    t(5, "Lunch", 7, "a-cash"),
    t(9, "Coffee & Pastry", 5, "a-cash"),
    t(12, "Restaurant", 22),
    t(16, "Groceries", 23),
    t(20, "Lunch", 7, "a-cash"),
    t(24, "Dinner Out", 8),
  ],
  "c-shopping": [
    t(4, "Online Store", 35),
    t(11, "Clothing Shop", 30),
    t(19, "Home Essentials", 20),
    t(27, "Gadget Accessory", 15),
  ],
  "c-transport": [
    t(3, "Grab Ride", 12, "a-cash"),
    t(8, "Commute Card Reload", 28),
    t(14, "Gas", 20, "a-cash"),
    t(20, "Gas", 25, "a-cash"),
    t(26, "Grab Ride", 15, "a-cash"),
  ],
  "c-bills": [
    t(3, "Electricity Bill", 40),
    t(5, "Internet", 30),
    t(7, "Water Bill", 15),
    t(18, "Mobile Plan", 15),
  ],
  "c-health": [t(10, "Pharmacy", 45, "a-cash"), t(22, "Clinic Visit", 55)],
  "c-fun": [t(13, "Streaming Subscription", 35), t(21, "Movie Night", 65)],
};

/** Split `total` by weights; the last piece takes the rounding remainder so the sum is exact. */
function split(total: number, weights: number[]) {
  const wsum = weights.reduce((a, b) => a + b, 0);
  let used = 0;
  return weights.map((w, i) => {
    const part =
      i === weights.length - 1 ? total - used : Math.floor((total * w) / wsum);
    used += part;
    return part;
  });
}

function buildTransactions(
  period: Period,
  spend: [string, number][],
  incomeMinor: number,
  cap: number, // last day that may hold a transaction (today, for the current month)
): Transaction[] {
  const days = lastDayOf(period);
  const out: Transaction[] = [];
  const push = (categoryId: string, type: TxType, tpl: Tpl, minor: number) => {
    // squeeze the template days into 1..cap so the current month never has future-dated rows
    const day = Math.min(days, Math.max(1, Math.ceil((tpl.day * cap) / 30)));
    const date = `${period.year}-${pad2(period.month)}-${pad2(day)}`;
    out.push({
      id: `t-${out.length + 1}`,
      accountId: tpl.acc,
      transactionType: type,
      categoryId,
      amount: dec(minor),
      currency: CURRENCY,
      transactionDate: date,
      description: tpl.desc,
      notes: null,
      createdAt: `${date}T08:00:00Z`,
      updatedAt: `${date}T08:00:00Z`,
    });
  };

  for (const [id, total] of spend) {
    const tpls = TEMPLATES[id];
    split(
      total,
      tpls.map((x) => x.w),
    ).forEach((m, i) => push(id, "expense", tpls[i], m));
  }
  const salary = Math.round(incomeMinor * (400 / 520));
  const [s1, s2] = split(salary, [1, 1]);
  push("c-salary", "income", t(15, "Salary", 1), s1);
  push("c-salary", "income", t(30, "Salary", 1), s2);
  push(
    "c-freelance",
    "income",
    t(18, "Freelance Project", 1),
    incomeMinor - salary,
  );

  return out.sort(
    (a, b) =>
      b.transactionDate.localeCompare(a.transactionDate) ||
      b.id.localeCompare(a.id, undefined, { numeric: true }),
  );
}

export function getMockDashboard(period: Period, today: string): DashboardData {
  const f = factor(period);
  const isCurrent = today.startsWith(periodKey(period));
  const cap = isCurrent ? Number(today.slice(8, 10)) : lastDayOf(period);
  const prevPeriod = shiftPeriod(period, -1);

  const spendNow = scaled(SPEND_NOW, f);
  const spendPrev = scaled(SPEND_PREV, f);
  const incomeNow = Math.round(INCOME_NOW * f);
  const incomePrev = Math.round(INCOME_PREV * f);
  const expenseNow = sum(spendNow);
  const expensePrev = sum(spendPrev);

  const totals = (
    p: Period,
    income: number,
    expense: number,
  ): ReportTotals => ({
    currency: CURRENCY,
    from: `${p.year}-${pad2(p.month)}-01`,
    to: `${p.year}-${pad2(p.month)}-${pad2(lastDayOf(p))}`,
    income: dec(income),
    expense: dec(expense),
    net: dec(income - expense),
  });

  // 6 months ending at `period`; the last two equal the current and previous totals
  const trend: ReportTrendPoint[] = [
    ...TREND_OLDER.map((m, i) => {
      const p = shiftPeriod(period, i - 5);
      const w = factor(p);
      return {
        periodMonth: p.month,
        periodYear: p.year,
        income: dec(Math.round(m.income * w)),
        expense: dec(Math.round(m.expense * w)),
      };
    }),
    {
      periodMonth: prevPeriod.month,
      periodYear: prevPeriod.year,
      income: dec(incomePrev),
      expense: dec(expensePrev),
    },
    {
      periodMonth: period.month,
      periodYear: period.year,
      income: dec(incomeNow),
      expense: dec(expenseNow),
    },
  ];

  // monthly limits for the four biggest categories
  const LIMITS: [string, string][] = [
    ["c-food", "1280.00"],
    ["c-shopping", "1300.00"],
    ["c-transport", "1155.00"],
    ["c-bills", "1200.00"],
  ];
  const budgets: Budget[] = LIMITS.map(([categoryId, amount]) => ({
    id: `b-${categoryId}`,
    categoryId,
    periodMonth: period.month,
    periodYear: period.year,
    amount,
    currency: CURRENCY,
    createdAt: `${period.year}-${pad2(period.month)}-01T00:00:00Z`,
    updatedAt: `${period.year}-${pad2(period.month)}-01T00:00:00Z`,
  }));
  const budgetSpent: BudgetSpend[] = spendNow.map(([categoryId, m]) => ({
    categoryId,
    periodMonth: period.month,
    periodYear: period.year,
    spent: dec(m),
  }));

  const duepayment: DuePayment[] = BILLS.map((b) => ({
    id: b.id,
    description: b.desc,
    amount: b.amount,
    currency: CURRENCY,
    dueDate: nextDue(today, b.day),
    categoryId: b.cat,
    accountId: b.acc,
  }));

  const categorySpend: ReportCategorySpend[] = spendRows(spendNow);

  return {
    currency: CURRENCY,
    period,
    current: totals(period, incomeNow, expenseNow),
    previous: totals(prevPeriod, incomePrev, expensePrev),
    trend,
    categorySpend,
    previousCategorySpend: spendRows(spendPrev),
    categories: CATEGORIES,
    accounts: ACCOUNTS,
    budgets,
    budgetSpent,
    transactions: buildTransactions(period, spendNow, incomeNow, cap),
    duepayment,
  };
}

/* ---- bills that repeat monthly: next due date on or after today ---- */
const BILLS: {
  id: string;
  desc: string;
  amount: string;
  day: number;
  cat: string;
  acc: string;
}[] = [
  {
    id: "u-elec",
    desc: "Electricity Bill",
    amount: "1880.00",
    day: 20,
    cat: "c-bills",
    acc: "a-bank",
  },
  {
    id: "u-net",
    desc: "Internet",
    amount: "1399.00",
    day: 22,
    cat: "c-bills",
    acc: "a-bank",
  },
  {
    id: "u-water",
    desc: "Water Bill",
    amount: "420.00",
    day: 25,
    cat: "c-bills",
    acc: "a-bank",
  },
  {
    id: "u-mobile",
    desc: "Mobile Plan",
    amount: "599.00",
    day: 28,
    cat: "c-bills",
    acc: "a-bank",
  },
  {
    id: "u-stream",
    desc: "Streaming Subscription",
    amount: "188.90",
    day: 6,
    cat: "c-fun",
    acc: "a-bank",
  },
];

function nextDue(today: string, day: number) {
  const [y, m, d] = today.split("-").map(Number);
  let p: Period = { year: y, month: m };
  if (day < d) p = shiftPeriod(p, 1);
  return `${p.year}-${pad2(p.month)}-${pad2(Math.min(day, lastDayOf(p)))}`;
}
