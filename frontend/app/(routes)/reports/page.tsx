import type { Metadata } from "next";
import { ReportsView } from "./_components/ReportsView";

export const metadata: Metadata = { title: "Reports · SpendWise" };

export default function ReportsPage() {
  return <ReportsView />;
}
