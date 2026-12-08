import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { formatMoney } from "@/lib/budget";
import type {
  BreakdownItem,
  BudgetLine,
  Category,
  Period,
  ReportFilters,
  ReportInsight,
  Transaction,
  TxAccount,
} from "@/lib/types";

export type PdfReportInput = {
  filters: ReportFilters;
  period: Period;
  currency: string;
  compareLabel: string;
  totals: {
    income: number;
    expense: number;
    net: number;
  };
  breakdown: BreakdownItem[];
  budgets: BudgetLine[];
  insights: ReportInsight[];
  transactions: Transaction[];
  categories: Category[];
  accounts: TxAccount[];
};

const pdfText = (value: string) =>
  value.replace(/₱/g, "PHP ").replace(/[–—]/g, "-");

export function exportReportPdf(filename: string, input: PdfReportInput) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;
  let y = 48;

  const accountName =
    input.filters.accountId === "all"
      ? "All Accounts"
      : (input.accounts.find((a) => a.id === input.filters.accountId)?.name ??
        input.filters.accountId);

  const catMap = new Map(input.categories.map((c) => [c.id, c.name]));
  const accMap = new Map(input.accounts.map((a) => [a.id, a.name]));

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("SpendWise Financial Report", marginX, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(
    pdfText(
      `Range: ${input.filters.range} (vs ${input.compareLabel})  |  Account: ${accountName}  |  Currency: ${input.currency}`,
    ),
    marginX,
    y,
  );
  doc.setTextColor(0);
  y += 22;

  // Summary table
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [["Metric", "Amount"]],
    body: [
      [
        "Total Income",
        pdfText(formatMoney(input.totals.income, input.currency)),
      ],
      [
        "Total Expenses",
        pdfText(formatMoney(input.totals.expense, input.currency)),
      ],
      ["Net Cash Flow", pdfText(formatMoney(input.totals.net, input.currency))],
    ],
    styles: { fontSize: 10, cellPadding: 6 },
    headStyles: { fillColor: [30, 41, 59] },
  });

  y =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? y + 80;
  y += 20;

  // Spending breakdown table
  if (input.breakdown.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Spending Breakdown", marginX, y);
    y += 8;

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      head: [["Category", "Share", "Spent"]],
      body: input.breakdown.map((item) => [
        pdfText(item.name),
        `${item.pct}%`,
        pdfText(formatMoney(item.spentMinor, input.currency)),
      ]),
      styles: { fontSize: 9, cellPadding: 5 },
      headStyles: { fillColor: [51, 65, 85] },
    });

    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? y + 60;
    y += 20;
  }

  // Budgets table
  if (input.budgets.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Budgets", marginX, y);
    y += 8;

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      head: [["Category", "Spent", "Limit", "Usage", "Status"]],
      body: input.budgets.map((line) => [
        pdfText(line.category.name),
        pdfText(formatMoney(line.spentMinor, input.currency)),
        pdfText(formatMoney(line.limitMinor, input.currency)),
        `${line.pct}%`,
        line.status,
      ]),
      styles: { fontSize: 9, cellPadding: 5 },
      headStyles: { fillColor: [51, 65, 85] },
    });

    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? y + 60;
    y += 20;
  }

  // Transactions table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`Transactions (${input.transactions.length})`, marginX, y);
  y += 8;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [["Date", "Type", "Account", "Category", "Description", "Amount"]],
    body: input.transactions.map((tx) => {
      const sign = tx.transactionType === "income" ? "+" : "-";
      return [
        tx.transactionDate,
        tx.transactionType,
        pdfText(accMap.get(tx.accountId) ?? ""),
        pdfText(
          tx.categoryId
            ? (catMap.get(tx.categoryId) ?? "Uncategorized")
            : "Uncategorized",
        ),
        pdfText(tx.description),
        pdfText(`${sign}${tx.amount} ${tx.currency}`),
      ];
    }),
    styles: { fontSize: 8.5, cellPadding: 5 },
    headStyles: { fillColor: [30, 41, 59] },
  });

  // Footer with page numbers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - marginX,
      doc.internal.pageSize.getHeight() - 20,
      { align: "right" },
    );
  }

  doc.save(filename);
}
