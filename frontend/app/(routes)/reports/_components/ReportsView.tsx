"use client";

import { Receipt, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import {
  buildLines,
  summarize as summarizeBudgets,
  currentPeriod,
} from "@/lib/budget";
import { exportReportPdf } from "@/lib/pdf";
import {
  buildBreakdown,
  buildInsights,
  buildTransactionsCsv,
  changePct,
  compareLabel,
  csvFilename,
  downloadCsv,
  rangeBounds,
  totalsMinor,
  trendRows,
} from "@/lib/reports";
import type { ReportData, ReportFilters } from "@/lib/types";
import { CategoryChange } from "./CategoryChange";
import { KeyInsights } from "./KeyInsights";
import { MonthlyTrendChart } from "./MonthlyTrendChart";
import { NetCashFlowCard } from "./NetCashFlowCard";
import { TopExpenses } from "./TopExpenses";
import { ReportStatCard } from "./ReportStatsCard";
import { ReportsHeader } from "./ReportsHeader";
import { SpendingBreakdown } from "./SpendingBreakdown";
import { ReportsSkeleton } from "./ReportSkeleton";
import { useReport } from "@/hooks/useReport";
import { toMinor } from "@/lib/account";

interface ReportContentProps {
  data: ReportData;
  filters: ReportFilters;
  loading: boolean;
  error: string | null;
  onFiltersChange: (f: ReportFilters) => void;
}

export function ReportsView() {
  const [filters, setFilters] = useState<ReportFilters>({
    range: "this_month",
    accountId: "all",
  });
  const { data, loading, error } = useReport(filters);
  if (!data) {
    return error ? (
      <p>Could not load the report: {error}</p>
    ) : (
      <ReportsSkeleton />
    );
  }

  return (
    <ReportContent
      data={data}
      filters={filters}
      loading={loading}
      error={error}
      onFiltersChange={setFilters}
    />
  );
}
function ReportContent({
  data,
  filters,
  loading,
  error,
  onFiltersChange,
}: ReportContentProps) {
  const { currency } = data;
  const compare = compareLabel(filters.range);

  const cur = useMemo(() => totalsMinor(data.current), [data]);
  const prev = useMemo(() => totalsMinor(data.previous), [data]);
  const rows = useMemo(() => trendRows(data.trend), [data]);
  const breakdown = useMemo(
    () => buildBreakdown(data.categorySpend, data.categories),
    [data],
  );
  const lines = useMemo(
    () =>
      buildLines(
        data.budgets,
        data.categories,
        data.budgetSpent,
        data.period,
        currency,
      ),
    [data, currency],
  );
  const budget = useMemo(
    () => summarizeBudgets(lines, currency),
    [lines, currency],
  );

  const expenseChange = changePct(cur.expense, prev.expense);
  const insights = useMemo(
    () =>
      buildInsights({
        incomeMinor: cur.income,
        netMinor: cur.net,
        expenseChange,
        compare,
        budgetPct: budget.pct,
        budgetStatus: budget.status,
        hasBudgets: budget.count > 0,
        currency,
      }),
    [cur, expenseChange, compare, budget, currency],
  );
  const previousMinor = useMemo(() => {
    const record: Record<string, number> = {};
    for (const s of data.previousCategorySpend) {
      if (s.categoryId) record[s.categoryId] = toMinor(s.spent);
    }
    return record;
  }, [data]);

  const bounds = rangeBounds(filters.range, currentPeriod()).current;
  const exportCsv = () =>
    downloadCsv(
      csvFilename(bounds),
      buildTransactionsCsv(data.transactions, data.categories, data.accounts),
    );
  const exportPdf = () => {
    exportReportPdf(`spendwise-report-${bounds.from}_to_${bounds.to}.pdf`, {
      filters,
      period: data.period,
      currency,
      compareLabel: compare,
      totals: cur,
      breakdown: breakdown.items,
      budgets: lines,
      insights,
      transactions: data.transactions,
      categories: data.categories,
      accounts: data.accounts,
    });
  };
  return (
    <div
      className={`relative -mx-6 -my-8 min-h-[calc(100%+4rem)] overflow-hidden bg-gradient-hero p-6 sm:-mx-9 sm:-my-10 sm:min-h-[calc(100%+5rem)] sm:p-8 ${loading ? "opacity-60 transition-opacity" : ""}`}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-glow/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-grid opacity-60" />

      {error && (
        <p role="alert" className="relative mb-4 text-sm text-destructive">
          Could not refresh the report: {error}
        </p>
      )}
      <ReportsHeader
        filters={filters}
        accounts={data.accounts}
        onChange={onFiltersChange}
        onExportCsv={exportCsv}
        onExportPdf={exportPdf}
        exportCsvDisabled={
          loading || Boolean(error) || data.transactions.length === 0
        }
        exportPdfDisabled={loading || Boolean(error)}
      />
      <div className="relative mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,1fr))]">
        <div className="md:col-span-2 xl:col-span-1">
          <NetCashFlowCard
            netMinor={cur.net}
            change={changePct(cur.net, prev.net)}
            compare={compare}
            currency={currency}
            trend={rows.map((r) => r.netMinor)}
          />
        </div>
        <ReportStatCard
          tone="tone-destructive"
          icon={Receipt}
          label="Total Expenses"
          hint="Everything you spent in the selected range"
          valueMinor={cur.expense}
          currency={currency}
          change={expenseChange}
          compare={compare}
          goodWhenUp={false}
          trend={rows.map((r) => r.expenseMinor)}
        />
        <ReportStatCard
          tone="tone-success"
          icon={Wallet}
          label="Total Income"
          hint="Everything you earned in the selected range"
          valueMinor={cur.income}
          currency={currency}
          change={changePct(cur.income, prev.income)}
          compare={compare}
          goodWhenUp
          trend={rows.map((r) => r.incomeMinor)}
        />
      </div>
      <div className="relative mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <MonthlyTrendChart rows={rows} currency={currency} />
        <SpendingBreakdown
          items={breakdown.items}
          totalMinor={breakdown.totalMinor}
          currency={currency}
        />
      </div>
      <div className="relative mt-5 space-y-5">
        <TopExpenses
          transactions={data.transactions}
          categories={data.categories}
        />

        <CategoryChange
          items={breakdown.items}
          categories={data.categories}
          currency={currency}
          previousMinor={previousMinor}
        />
        <KeyInsights insights={insights} />
      </div>
    </div>
  );
}
