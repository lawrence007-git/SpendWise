// Users have no timezone column; fallback for "today" when the client doesn't send one
export const APP_TZ = process.env.APP_TZ ?? "Asia/Manila";

export const pad = (n: number) => String(n).padStart(2, "0");

export const isoDate = (y: number, m: number, d: number) =>
  `${y}-${pad(m)}-${pad(d)}`;

export const isValidTz = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

/** Today's date as YYYY-MM-DD in the given timezone. */
export const todayIn = (timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
