import { TrendingUp } from "lucide-react";
import { TrendChart, type TrendSeries } from "./TrendChart";
import { Panel } from "./Panel";
import type { TrendRow } from "@/lib/types";

const SERIES: readonly TrendSeries[] = [
  { key: "incomeMinor", label: "Income", tone: "tone-success", fill: true },
  {
    key: "expenseMinor",
    label: "Expenses",
    tone: "tone-destructive",
    fill: true,
  },
];

export function TrendCard({
  rows,
  currency,
}: {
  rows: TrendRow[];
  currency: string;
}) {
  return (
    <Panel title="Monthly Trend" icon={TrendingUp} delay={320}>
      <TrendChart
        rows={rows}
        series={SERIES}
        currency={currency}
        ariaLabel="Monthly income and expenses"
      />
    </Panel>
  );
}
