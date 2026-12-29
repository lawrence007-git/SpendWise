"use client";

import { useToday } from "@/hooks/useClock";
import { DashboardContent } from "./DashboardContent";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { useDashboard } from "@/hooks/useDashboard";
import type { ReactNode } from "react";
export function DashboardView() {
  const today = useToday();
  return today ? (
    <DashboardLoader today={today} />
  ) : (
    <DashboardShell>
      <DashboardSkeleton />
    </DashboardShell>
  );
}
function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative -mx-6 -my-8 min-h-[calc(100%+4rem)] bg-gradient-hero p-6 sm:-mx-9 sm:-my-10 sm:min-h-[calc(100%+5rem)] sm:p-8">
      <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]">
        {children}
      </div>
    </div>
  );
}

function DashboardLoader({ today }: { today: string }) {
  const { data, loading, error } = useDashboard(today);

  if (!data) {
    return error ? (
      <DashboardShell>
        <p role="alert" className="relative text-sm text-destructive">
          Could not load the Dashboard: {error}
        </p>
      </DashboardShell>
    ) : (
      <DashboardShell>
        <DashboardSkeleton />
      </DashboardShell>
    );
  }
  return (
    <DashboardContent
      data={data}
      today={today}
      loading={loading}
      error={error}
    />
  );
}
