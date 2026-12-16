import type { LucideIcon } from "lucide-react";

export type Kind = "bank" | "cash" | "ewallet";
export type Tone = "primary" | "success" | "glow" | "amber";

export type Account = {
  id: string;
  name: string;
  balance: string;
  accountType: Kind;
  currency: string;
  tone: Tone;
  last4?: string | null;
  openingBalance: string;
  archiveAt: string | null;
  createdAt: string;
};

export type Activity = {
  id: string;
  date: string;
  description: string;
  icon: LucideIcon;
  accountId: string;
  amountMinor: number;
};

export type TxType = "income" | "expense";

export type TxAccount = Pick<Account, "id" | "name" | "accountType">;

export type Transaction = {
  id: string;
  accountId: string;
  transactionType: TxType;
  categoryId: string | null;
  amount: string;
  currency: string;
  transactionDate: string;
  description: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CategoryColor =
  | "primary"
  | "success"
  | "glow"
  | "amber"
  | "destructive"
  | "violet"
  | "blue"
  | "pink";

export type CategoryIcon =
  | "cart"
  | "utensils"
  | "home"
  | "car"
  | "zap"
  | "briefcase"
  | "laptop"
  | "gift"
  | "heart"
  | "plane"
  | "book"
  | "coffee"
  | "wallet"
  | "music"
  | "paw"
  | "receipt";

export type Category = {
  id: string;
  name: string;
  transactionType: TxType;
  color: CategoryColor;
  icon: CategoryIcon;
  archiveAt: string | null;
  transactionCount?: number;
  totalMinor?: number; // integer centavos
};

export type Budget = {
  id: string;
  categoryId: string;
  periodMonth: number;
  periodYear: number;
  amount: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
};

export type Period = { month: number; year: number };

export type BudgetSpend = {
  categoryId: string;
  periodMonth: number;
  periodYear: number;
  spent: string;
};

export type BudgetWeek = { label: string; spent: string };

export type BudgetActivityItem = {
  id: string;
  date: string;
  categoryId: string;
  amount: string;
  action: "spent";
};

export type BudgetSummary = {
  currency: string;
  spent: BudgetSpend[];
  weekly: BudgetWeek[];
  activity: BudgetActivityItem[];
};

export type BudgetLine = {
  budget: Budget;
  category: Category;
  limitMinor: number;
  spentMinor: number;
  pct: number;
  status: BudgetStatus;
};

export type ReportRange =
  | "this_month"
  | "last_month"
  | "last_3_months"
  | "this_year";

export type ReportFilters = { range: ReportRange; accountId: string };

export type ReportTotals = {
  currency: string;
  from: string;
  to: string;
  income: string;
  expense: string;
  net: string;
};

export type ReportCategorySpend = { categoryId: string | null; spent: string };

export type ReportTrendPoint = {
  periodMonth: number;
  periodYear: number;
  income: string;
  expense: string;
};

export type ReportData = {
  currency: string;
  period: Period;
  current: ReportTotals;
  previous: ReportTotals;
  categorySpend: ReportCategorySpend[];
  previousCategorySpend: ReportCategorySpend[];
  trend: ReportTrendPoint[];
  categories: Category[];
  accounts: TxAccount[];
  budgets: Budget[];
  budgetSpent: BudgetSpend[];
  transactions: Transaction[];
};

export type TrendRow = {
  label: string;
  year: number;
  incomeMinor: number;
  expenseMinor: number;
  netMinor: number;
};

export type BreakdownItem = {
  id: string;
  name: string;
  icon: CategoryIcon;
  tone: string;
  spentMinor: number;
  pct: number;
};

export type InsightIcon = "trend" | "savings" | "budget";
export type InsightTone =
  | "tone-success"
  | "tone-amber"
  | "tone-destructive"
  | "tone-primary";

export type ReportInsight = {
  id: string;
  icon: InsightIcon;
  tone: InsightTone;
  title: string;
  note: string;
};

/* ---------- Dashboard ---------- */

export type DashboardData = {
  currency: string;
  period: Period;
  current: ReportTotals;
  previous: ReportTotals;
  trend: ReportTrendPoint[];
  categorySpend: ReportCategorySpend[];
  previousCategorySpend: ReportCategorySpend[];
  categories: Category[];
  accounts: Account[];
  budgets: Budget[];
  budgetSpent: BudgetSpend[];
  transactions: Transaction[];
  duepayment: DuePayment[];
};

export type CalendarCell = {
  iso: string;
  day: number;
  inMonth: boolean;
  hasIncome: boolean;
  hasExpense: boolean;
};

export type DuePayment = {
  id: string;
  description: string;
  amount: string;
  currency: string;
  dueDate: string; // YYYY-MM-DD
  categoryId: string | null;
  accountId: string;
};

export type DashboardInsight = {
  message: string;
  tone: "tone-amber" | "tone-success";
};

/* ---------- derived UI shapes ---------- */
export type BudgetStatus = "on_track" | "near_limit" | "over";

/* ---------- UI state ---------- */
export type Tab = "all" | TxType;
export type SortKey = "name" | "usage" | "total";
export type ViewMode = "grid" | "list";
