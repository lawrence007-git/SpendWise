import {
  ChevronDown,
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { RANGE_OPTIONS } from "@/lib/reports";
import type { ReportFilters, ReportRange, TxAccount } from "@/lib/types";

type Props = {
  filters: ReportFilters;
  accounts: TxAccount[];
  onChange: (f: ReportFilters) => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  exportCsvDisabled?: boolean;
  exportPdfDisabled?: boolean;
};

export function ReportsHeader({
  filters,
  accounts,
  onChange,
  onExportCsv,
  onExportPdf,
  exportCsvDisabled,
  exportPdfDisabled,
}: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);
  return (
    <header className="relative flex flex-wrap items-end justify-between gap-4">
      <div className="animate-fade-up">
        <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
          Reports
        </p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Your Financial <span className="gradient-text">Overview</span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          Track your spending, find insights, and make smarter financial
          decisions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <NativeSelect
          aria-label="Date range"
          value={filters.range}
          onChange={(e) =>
            onChange({ ...filters, range: e.target.value as ReportRange })
          }
        >
          {RANGE_OPTIONS.map((o) => (
            <NativeSelectOption key={o.value} value={o.value}>
              {o.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Account"
          value={filters.accountId}
          onChange={(e) => onChange({ ...filters, accountId: e.target.value })}
        >
          <NativeSelectOption value="all">All Accounts</NativeSelectOption>
          {accounts.map((a) => (
            <NativeSelectOption key={a.id} value={a.id}>
              {a.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <div className="relative" ref={menuRef}>
          <Button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <Download aria-hidden="true" />
            Export
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </Button>

          {open && (
            <div
              role="menu"
              aria-label="Export options"
              className="absolute right-0 z-30 mt-2 w-44 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
            >
              <button
                type="button"
                role="menuitem"
                disabled={exportCsvDisabled}
                onClick={() => {
                  setOpen(false);
                  onExportCsv();
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={exportPdfDisabled}
                onClick={() => {
                  setOpen(false);
                  onExportPdf();
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Export PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
