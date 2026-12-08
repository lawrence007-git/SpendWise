"use client";

import { useEffect, useState } from "react";
import { useApi } from "@/lib/api";
import { currentPeriod, periodQuery } from "@/lib/budget";
import { reportQueries } from "@/lib/reports";
import type {
  Budget,
  BudgetSummary,
  Transaction,
  ReportTotals,
  ReportData,
  ReportFilters,
  ReportCategorySpend,
  ReportTrendPoint,
  TxAccount,
  Category,
} from "@/lib/types";

export function useReport(filters: ReportFilters) {
  const api = useApi();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { range, accountId } = filters;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const qs = reportQueries({ range, accountId }, currentPeriod());

    Promise.all([
      api<ReportTotals>(`/reports/summary?${qs.current}`),
      api<ReportTotals>(`/reports/summary?${qs.previous}`),
      api<ReportCategorySpend[]>(`/reports/category?${qs.current}`),
      api<ReportCategorySpend[]>(`/reports/category?${qs.previous}`),
      api<ReportTrendPoint[]>(`/reports/trend?${qs.trend}`),
      api<Transaction[]>(`/reports/transactions?${qs.current}`),
      api<TxAccount[]>(`/accounts`),
      api<Category[]>(`/categories?includeArchived=true`),
      api<BudgetSummary>(
        `/budgets/summary?${periodQuery(qs.budgetPeriod)}`,
      ).then((s) => s.spent),
      api<Budget[]>(`/budgets?${periodQuery(qs.budgetPeriod)}`),
    ])
      .then(
        ([
          current,
          previous,
          categorySpend,
          previousCategorySpend,
          trend,
          transactions,
          accounts,
          categories,
          budgetSpent,
          budgets,
        ]) => {
          if (cancelled) return;
          setData({
            currency: current.currency,
            period: qs.budgetPeriod,
            current,
            previous,
            categorySpend,
            previousCategorySpend,
            trend,
            transactions,
            accounts,
            categories,
            budgetSpent,
            budgets,
          });
        },
      )
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [api, range, accountId]);
  return { data, loading, error };
}
