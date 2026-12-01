import type { Metadata } from "next";
import { BudgetsView } from "./_components/BudgetView";

export const metadata: Metadata = { title: "Budgets · SpendWise" };

export default function BudgetsPage() {
  return <BudgetsView />;
}
