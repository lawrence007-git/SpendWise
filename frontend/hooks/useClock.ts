"use client";

import { useSyncExternalStore } from "react";
import { todayISO } from "@/lib/transaction";

const subscribe = (notify: () => void) => {
  const id = setInterval(notify, 60_000);
  document.addEventListener("visibilitychange", notify);
  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", notify);
  };
};
/** Today as YYYY-MM-DD in the browser's timezone. null on the server, so nothing mismatches on hydration. */
export const useToday = () =>
  useSyncExternalStore<string | null>(subscribe, todayISO, () => null);

/** Hour of day (0-23) in the browser's timezone. null on the server. */
export const useHour = () =>
  useSyncExternalStore<number | null>(
    subscribe,
    () => new Date().getHours(),
    () => null,
  );
