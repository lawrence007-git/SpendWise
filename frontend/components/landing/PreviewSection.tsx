import { DashboardPreview } from "./DashboardPreview";

export function PreviewSection() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 className="max-w-xl text-3xl font-bold sm:text-4xl">
            Your whole month on one screen
          </h2>
          <p className="mt-3 text-muted-foreground">
            Income, expenses and budget limits, side by side. Sample data shown.
          </p>
        </div>
        <div data-shape="chart" aria-hidden className="h-64" />
      </div>
      <div className="mt-10">
        <DashboardPreview />
      </div>
    </section>
  );
}
