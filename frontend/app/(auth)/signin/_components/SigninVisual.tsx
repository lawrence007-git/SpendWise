import { Logo } from "@/components/landing/Logo";

const totals = [
  ["Income", "₱48,250.00"],
  ["Expenses", "₱31,980.50"],
  ["Left over", "₱16,269.50"],
];

const budgets = [
  { name: "Groceries", used: 62, color: "bg-success" },
  { name: "Dining out", used: 86, color: "bg-warning" },
  { name: "Transport", used: 104, color: "bg-destructive" },
];

const enter =
  "motion-safe:animate-in motion-safe:fade-in fill-mode-both ease-out duration-500";

export function SignInVisual() {
  return (
    <aside className="auth-visual-surface hidden min-h-0 flex-col overflow-hidden p-10 lg:flex xl:p-14">
      <Logo />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8">
        <h2 className="text-balance font-display text-4xl font-bold leading-tight">
          Know where every peso goes.
        </h2>

        <figure
          className={`${enter} motion-safe:slide-in-from-bottom-4 rounded-2xl bg-card p-6 text-card-foreground shadow-elevated`}
        >
          <figcaption className="text-sm text-muted-foreground">
            Sample month
          </figcaption>
          <dl className="mt-3 grid grid-cols-3 gap-3 border-b border-border pb-5">
            {totals.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm font-bold tabular-nums xl:text-base">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <ul className="mt-5 space-y-4">
            {budgets.map((b, i) => (
              <li key={b.name}>
                <div className="flex justify-between text-sm">
                  <span>{b.name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {b.used > 100 ? `${b.used}%, over budget` : `${b.used}%`}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${b.color} motion-safe:animate-in motion-safe:slide-in-from-left fill-mode-both duration-700 ease-out`}
                    style={{
                      width: `${Math.min(b.used, 100)}%`,
                      animationDelay: `${250 + i * 80}ms`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </aside>
  );
}
