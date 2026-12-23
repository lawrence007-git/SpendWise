import { Skeleton } from "@/components/ui/skeleton";

const card = "rounded-2xl border bg-card p-5 shadow-soft";

function Title() {
  return <Skeleton className="mb-4 h-7 w-44" />;
}

function TableCard({ rows }: { rows: number }) {
  return (
    <div className={card}>
      <Title />
      <Skeleton className="mb-2 h-4 w-full" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="border-t py-2.5">
          <Skeleton className="h-7 w-full" />
        </div>
      ))}
    </div>
  );
}

export function ReportsSkeleton() {
  return (
    <div
      className="-mx-6 -my-8 p-6 sm:-mx-9 sm:-my-10 sm:p-8"
      aria-busy="true"
      aria-label="Loading report"
    >
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mt-1 h-10 w-72 max-w-full sm:h-12 sm:w-[30rem]" />
          <Skeleton className="mt-2 h-6 w-80 max-w-full sm:w-[34rem]" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-28" />
        </div>
      </header>

      {/* Net cash flow, expenses, income */}
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,1fr))]">
        <div className={`${card} min-h-44 md:col-span-2 xl:col-span-1`}>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="mt-3 h-10 w-48" />
          <Skeleton className="mt-3 h-6 w-36 rounded-full" />
        </div>
        {[0, 1].map((i) => (
          <div key={i} className={`${card} flex min-h-44 items-start gap-4`}>
            <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-2 h-8 w-4/5" />
              <Skeleton className="mt-2 h-6 w-32 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Monthly trend and spending breakdown */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className={card}>
          <Title />
          <Skeleton className="mb-2 ml-auto h-4 w-56" />
          <Skeleton className="h-[260px] w-full" />
        </div>
        <div className={card}>
          <Title />
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="h-44 w-44 shrink-0 animate-pulse rounded-full border-[26px] border-muted" />
            <div className="w-full flex-1 space-y-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-7 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top expenses, category change, key insights */}
      <div className="mt-5 space-y-5">
        <TableCard rows={5} />
        <TableCard rows={5} />
        <div className={card}>
          <Title />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
