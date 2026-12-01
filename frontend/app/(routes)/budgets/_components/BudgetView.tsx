"use client";

import { useMemo, useState, useEffect } from "react";
import { toMinor } from "@/lib/account";
import {
  buildLines,
  changeVsPrevious,
  currentPeriod,
  fromMinor,
  inPeriod,
  shiftPeriod,
  summarize,
} from "@/lib/budget";
import type { Budget, Period } from "@/lib/types";
import { useBudgets } from "@/hooks/useBudget";
import { BudgetActivity } from "./BudgetActivity";
import { BudgetDialog } from "./BudgetDialog";
import { BudgetsHeader } from "./BudgetHeader";
import { BudgetInsights } from "./BudgetInsight";
import { BudgetList } from "./BudgetList";
import { BudgetPromo } from "./BudgetPromo";
import { BudgetStats } from "./BudgetStats";
import { BudgetUsage } from "./BudgetUsage";

type Props = {
  onPeriodChange?: (p: Period) => void;
  reportHref?: string;
  activityHref?: string;
};

const FALLBACK_PERIOD: Period = { year: 2026, month: 1 };

/** Client container: owns the state and composes the presentational pieces. */
export function BudgetsView({ reportHref, activityHref }: Props) {
  const [today, setToday] = useState<Period>(FALLBACK_PERIOD);
  const [period, setPeriod] = useState<Period>(FALLBACK_PERIOD);
  const [dialog, setDialog] = useState<{
    open: boolean;
    editing: Budget | null;
  }>({ open: false, editing: null });

  useEffect(() => {
    const now = currentPeriod();
    setToday(now);
    setPeriod(now);
  }, []);

  const {
    categories,
    budgets,
    summary,
    error,
    clearError,
    create,
    update,
    remove,
    copyPrevious,
  } = useBudgets(period);

  const currency = summary?.currency ?? "";
  const spent = useMemo(() => summary?.spent ?? [], [summary]);

  const lines = useMemo(
    () => buildLines(budgets, categories, spent, period, currency),
    [budgets, categories, spent, period, currency],
  );
  const totals = useMemo(() => summarize(lines, currency), [lines, currency]);
  const change = useMemo(
    () => changeVsPrevious(budgets, period, currency),
    [budgets, period, currency],
  );
  const canCopyPrevious = budgets.some((b) =>
    inPeriod(b, shiftPeriod(period, -1)),
  );

  const openCreate = () => setDialog({ open: true, editing: null });
  const openEdit = (b: Budget) => setDialog({ open: true, editing: b });

  // Normalize "5000" -> "5000.00" before sending, like NUMERIC(12,2) returns it
  const save = async (categoryId: string, rawAmount: string, id?: string) => {
    const amount = fromMinor(toMinor(rawAmount));
    if (id) await update(id, amount);
    else await create(categoryId, amount);
  };

  // First load: same markup on server and client, so no hydration mismatch
  if (!summary) {
    return (
      <div className="p-10 text-center text-muted-foreground">
        {error ?? "Loading budgets..."}
      </div>
    );
  }

  return (
    <div className="relative -mx-6 -my-8 min-h-[calc(100%+4rem)] overflow-hidden bg-gradient-hero p-6 sm:-mx-9 sm:-my-10 sm:min-h-[calc(100%+5rem)] sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-glow/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-grid opacity-60" />

      <BudgetsHeader />

      <div className="relative mt-6 grid gap-4 md:grid-cols-3 xl:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div className="md:col-span-3 xl:col-span-1">
          <BudgetUsage
            pct={totals.pct}
            spentMinor={totals.spentMinor}
            limitMinor={totals.limitMinor}
            status={totals.status}
            currency={currency}
            hasBudgets={totals.count > 0}
          />
        </div>
        <BudgetStats
          limitMinor={totals.limitMinor}
          spentMinor={totals.spentMinor}
          remainingMinor={totals.remainingMinor}
          pct={totals.pct}
          currency={currency}
          change={change}
        />
      </div>

      <div className="relative mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <BudgetList
          lines={lines}
          period={period}
          currentPeriod={today}
          onPeriodChange={setPeriod}
          onAdd={openCreate}
          onEdit={openEdit}
          onDelete={remove}
          canCopyPrevious={canCopyPrevious}
          onCopyPrevious={copyPrevious}
        />
        <BudgetInsights
          status={totals.status}
          pct={totals.pct}
          limitMinor={totals.limitMinor}
          spentMinor={totals.spentMinor}
          currency={currency}
          weekly={summary.weekly}
          hasBudgets={totals.count > 0}
          reportHref={reportHref}
        />
      </div>

      <div className="relative mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <BudgetActivity
          items={summary.activity}
          categories={categories}
          currency={currency}
          viewAllHref={activityHref}
        />
        <BudgetPromo onCreate={openCreate} />
      </div>

      <BudgetDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        editing={dialog.editing}
        period={period}
        currency={currency}
        categories={categories}
        budgets={budgets}
        onSave={save}
      />
    </div>
  );
}
