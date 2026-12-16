"use client";

import { useState, useEffect } from "react";
import { useApi } from "@/lib/api";
import { periodQuery, parsePeriod } from "@/lib/budget";
import { reportQueries } from "@/lib/reports";
import type {
  DashboardData,
  ReportTotals,
  ReportCategorySpend,
  ReportTrendPoint,
  Transaction,
  Category,
  BudgetSummary,
  Budget,
} from "@/lib/types";
import { fromApi, type ApiAccount } from "@/lib/account";

export function useDashboard(today: string) {
  const api = useApi();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const monthKey = today.slice(0, 7);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const period = parsePeriod(monthKey);
    const qs = reportQueries({ range: "this_month", accountId: "all" }, period);

    Promise.all([
      api<ReportTotals>(`/reports/summary?${qs.current}`),
      api<ReportTotals>(`/reports/summary?${qs.previous}`),
      api<ReportCategorySpend[]>(`/reports/category?${qs.current}`),
      api<ReportCategorySpend[]>(`/reports/category?${qs.previous}`),
      api<ReportTrendPoint[]>(`/reports/trend?${qs.trend}`),
      api<Transaction[]>(`/reports/transactions?${qs.current}`),
      api<ApiAccount[]>(`/accounts`).then((list) => list.map(fromApi)),
      api<Category[]>(`/categories?includeArchived=true`),
      api<Budget[]>(`/budgets?${periodQuery(qs.budgetPeriod)}`),

      api<BudgetSummary>(
        `/budgets/summary?${periodQuery(qs.budgetPeriod)}`,
      ).then((s) => s.spent),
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
          budgets,
          budgetSpent,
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
            duepayment: [],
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
  }, [api, monthKey]);
  return { data, loading, error };
}
