"use client";

import {
  ArrowDown,
  ArrowUp,
  Landmark,
  PiggyBank,
  Receipt,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useHour } from "@/hooks/useClock";
import {
  buildLines,
  formatMoney,
  parsePeriod,
  periodKey,
  periodLabel,
  summarize,
} from "@/lib/budget";
import {
  balanceSeries,
  buildCalendar,
  buildInsight,
  defaultDay,
  quoteFor,
  totalBalanceMinor,
} from "@/lib/dashboard";
import { deltaStyle } from "@/lib/dashboard-helpers";
import { changePct, totalsMinor, trendRows } from "@/lib/reports";
import { cn } from "@/lib/utils";
import { AccountsCard } from "./AccountCard";
import { BudgetProgress } from "./BudgetProgress";
import { CalendarCard } from "./CalendarCard";
import { GreetingBanner } from "./GreetingBanner";
import { InsightsCard } from "./InsightsCard";
import { KpiCard } from "./KpiCard";
import { RecentActivity } from "./RecentActivity";
import { SpendingOverview } from "./SpendingOverview";
import { UpcomingPayments } from "./DuePayment";
import { TrendCard } from "./TrendCard";
import { DashboardData } from "@/lib/types";

interface DashboardContentProps {
  today: string;
  data: DashboardData;
  loading: boolean;
  error: string | null;
}

export function DashboardContent({
  today,
  data,
  loading,
  error,
}: DashboardContentProps) {
  const hour = useHour();
  const [picked, setPicked] = useState<string | null>(null);

  const { month: tm, year: ty } = parsePeriod(today);
  const thisMonth = useMemo(() => ({ month: tm, year: ty }), [tm, ty]);

  const { currency, current, previous } = data;

  const cur = useMemo(() => totalsMinor(current), [current]);
  const prev = useMemo(() => totalsMinor(previous), [previous]);
  const rows = useMemo(() => trendRows(data.trend), [data]);
  const balance = useMemo(
    () => totalBalanceMinor(data.accounts, currency),
    [data, currency],
  );
  const balanceTrend = useMemo(
    () =>
      balanceSeries(
        balance,
        rows.map((r) => r.netMinor),
      ),
    [balance, rows],
  );

  const lines = useMemo(
    () =>
      buildLines(
        data.budgets,
        data.categories,
        data.budgetSpent,
        thisMonth,
        currency,
      ),
    [data, thisMonth, currency],
  );
  const budget = useMemo(() => summarize(lines, currency), [lines, currency]);
  const insight = useMemo(
    () =>
      buildInsight(
        data.categorySpend,
        data.previousCategorySpend,
        data.categories,
      ),
    [data],
  );
  const cells = useMemo(
    () => buildCalendar(thisMonth, data.transactions),
    [thisMonth, data.transactions],
  );

  // A day picked in another month no longer applies: fall back to a sensible default
  const selected = picked?.startsWith(periodKey(thisMonth))
    ? picked
    : defaultDay(thisMonth, today, data.transactions);

  const netDelta = deltaStyle(cur.net);
  const BalanceArrow = netDelta.up ? ArrowUp : ArrowDown;

  return (
    <div
      className={`relative -mx-6 -my-8 min-h-[calc(100%+4rem)] overflow-hidden bg-gradient-hero p-6 sm:-mx-9 sm:-my-10 sm:min-h-[calc(100%+5rem)] sm:p-8  ${loading ? "opacity-60 transition-opacity" : ""}`}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-glow/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-grid opacity-60" />

      {error && (
        <p role="alert" className="relative mb-4 text-sm text-destructive">
          Could not refresh the Dashboard: {error}
        </p>
      )}
      <div className="relative space-y-5">
        <GreetingBanner
          hour={hour}
          quote={quoteFor(today)}
          subtitle={`Here’s your financial overview for ${periodLabel(thisMonth)}.`}
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <KpiCard
            tone="tone-blue"
            icon={Wallet}
            label="Total Balance"
            valueMinor={balance}
            currency={currency}
            trend={balanceTrend}
            delay={60}
            caption={
              <>
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-bold",
                    netDelta.color,
                  )}
                >
                  <BalanceArrow className="h-3 w-3" aria-hidden="true" />
                  {formatMoney(Math.abs(cur.net), currency)}
                </span>
                <span className="text-muted-foreground">
                  {cur.net >= 0 ? "added" : "spent more"} this month
                </span>
              </>
            }
          />
          <KpiCard
            tone="tone-success"
            icon={Landmark}
            label="Total Income"
            valueMinor={cur.income}
            currency={currency}
            trend={rows.map((r) => r.incomeMinor)}
            change={changePct(cur.income, prev.income)}
            delay={100}
          />
          <KpiCard
            tone="tone-destructive"
            icon={Receipt}
            label="Total Expenses"
            valueMinor={cur.expense}
            currency={currency}
            trend={rows.map((r) => r.expenseMinor)}
            change={changePct(cur.expense, prev.expense)}
            goodWhenUp={false}
            delay={140}
          />
          <KpiCard
            tone="tone-violet"
            icon={PiggyBank}
            label="Net Cash Flow"
            valueMinor={cur.net}
            currency={currency}
            trend={rows.map((r) => r.netMinor)}
            change={changePct(cur.net, prev.net)}
            delay={180}
          />
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]">
          <div className="grid gap-5 self-stretch xl:grid-rows-2 [&>*]:h-full">
            <AccountsCard
              accounts={data.accounts}
              totalMinor={balance}
              currency={currency}
            />

            <SpendingOverview
              spending={data.categorySpend}
              categories={data.categories}
              currency={currency}
            />
          </div>
          <div className="flex flex-col gap-5">
            <CalendarCard
              cells={cells}
              transactions={data.transactions}
              categories={data.categories}
              currency={currency}
              today={today}
              selected={selected}
              onSelect={setPicked}
            />
            <UpcomingPayments
              className="flex-1"
              payments={data.duepayment}
              categories={data.categories}
              currency={currency}
              today={today}
            />
          </div>
        </div>

        <TrendCard rows={rows} currency={currency} />

        <div className="grid gap-5 xl:grid-cols-2">
          <BudgetProgress
            lines={lines}
            currency={currency}
            remainingMinor={budget.remainingMinor}
          />
          <RecentActivity
            transactions={data.transactions}
            categories={data.categories}
            currency={currency}
          />
        </div>

        <div className="grid gap-5 xl:grid-cols-1">
          <InsightsCard
            insight={insight}
            bars={rows.map((r) => r.expenseMinor)}
          />
        </div>
      </div>
    </div>
  );
}
