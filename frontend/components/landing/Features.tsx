const groups = [
  {
    title: "Record",
    items: [
      ["Accounts", "Track cash, bank and e-wallet balances in one place."],
      [
        "Income and expenses",
        "Save the amount, category, date, merchant and notes.",
      ],
      [
        "Custom categories",
        "Create, edit and archive categories that fit your life.",
      ],
    ],
  },
  {
    title: "Plan",
    items: [
      ["Monthly budgets", "Set a limit per category and see how much is used."],
      ["Dashboard", "Income, expenses, net cash flow and budgets together."],
    ],
  },
  {
    title: "Review",
    items: [
      ["Reports", "Charts for category spending and month-to-month trends."],
      ["Search and filter", "Narrow by date, account, category or type."],
      ["Export", "Take your transactions with you as CSV."],
    ],
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div data-shape="rings" aria-hidden className="h-64 lg:order-first" />
        <h2 className="max-w-xl text-3xl font-bold sm:text-5xl">
          Record it, plan it, review it
        </h2>
      </div>
      <div className="mt-14">
        {groups.map((g) => (
          <div
            key={g.title}
            className="grid gap-6 border-t py-10 md:grid-cols-4"
          >
            <h3 className="text-2xl font-bold text-primary">{g.title}</h3>
            <dl className="grid gap-8 md:col-span-3 md:grid-cols-3">
              {g.items.map(([name, text]) => (
                <div key={name}>
                  <dt className="font-semibold">{name}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {text}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
