"use client";

import { useCallback, useEffect, useState } from "react";
import { useApi } from "@/lib/api";
import { inPeriod, periodQuery, shiftPeriod } from "@/lib/budget";
import type { Budget, BudgetSummary, Category, Period } from "@/lib/types";

const json = (body: unknown) => JSON.stringify(body);

export function useBudgets(period: Period) {
  const api = useApi();
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]); // selected + previous month
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Categories don't depend on the month: load once
  useEffect(() => {
    api<Category[]>("/categories")
      .then(setCategories)
      .catch((e: Error) => setError(e.message));
  }, [api]);

  // Budgets (selected + previous month) and the summary, per selected month
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      api<Budget[]>(`/budgets?${periodQuery(period)}`),
      api<Budget[]>(`/budgets?${periodQuery(shiftPeriod(period, -1))}`),
      api<BudgetSummary>(`/budgets/summary?${periodQuery(period)}`),
    ])
      .then(([current, previous, s]) => {
        if (cancelled) return;
        setBudgets([...current, ...previous]);
        setSummary(s);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [api, period]);

  // weekly + activity depend on which categories are budgeted: refetch after create/delete
  const reloadSummary = useCallback(
    () =>
      api<BudgetSummary>(`/budgets/summary?${periodQuery(period)}`).then(
        setSummary,
      ),
    [api, period],
  );

  // create/update throw so the dialog can show the server's message (e.g. 409)
  const create = async (categoryId: string, amount: string) => {
    const created = await api<Budget>("/budgets", {
      method: "POST",
      body: json({
        categoryId,
        periodMonth: period.month,
        periodYear: period.year,
        amount,
      }),
    });
    setBudgets((xs) => [...xs, created]);
    await reloadSummary();
  };

  const update = async (id: string, amount: string) => {
    const updated = await api<Budget>(`/budgets/${id}`, {
      method: "PATCH",
      body: json({ amount }),
    });
    setBudgets((xs) => xs.map((b) => (b.id === id ? updated : b)));
  };

  // remove/copyPrevious report errors through `error` (no dialog to show them in)
  const remove = async (id: string) => {
    try {
      await api(`/budgets/${id}`, { method: "DELETE" });
      setBudgets((xs) => xs.filter((b) => b.id !== id));
      await reloadSummary();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const copyPrevious = async () => {
    const prev = shiftPeriod(period, -1);
    const have = new Set(
      budgets.filter((b) => inPeriod(b, period)).map((b) => b.categoryId),
    );
    const toCopy = budgets.filter(
      (b) => inPeriod(b, prev) && !have.has(b.categoryId),
    );

    // allSettled: an archived category (404) or an existing budget (409) shouldn't stop the rest
    const results = await Promise.allSettled(
      toCopy.map((b) =>
        api<Budget>("/budgets", {
          method: "POST",
          body: json({
            categoryId: b.categoryId,
            periodMonth: period.month,
            periodYear: period.year,
            amount: b.amount,
          }),
        }),
      ),
    );
    const created = results.flatMap((r) =>
      r.status === "fulfilled" ? [r.value] : [],
    );

    setBudgets((xs) => [...xs, ...created]);
    if (created.length < toCopy.length) {
      setError(
        `${toCopy.length - created.length} budget(s) couldn't be copied.`,
      );
    }
    try {
      await reloadSummary();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return {
    categories,
    budgets,
    summary,
    loading,
    error,
    clearError: () => setError(null),
    create,
    update,
    remove,
    copyPrevious,
  };
}
