// NUMERIC strings <-> integer centavos, no float math
export const toMinor = (s: string) => {
  const neg = s.startsWith("-");
  const [i, f = ""] = s.replace("-", "").split(".");
  const v = Number(i) * 100 + Number(f.padEnd(2, "0").slice(0, 2));
  return neg ? -v : v;
};

export const fromMinor = (m: number) => {
  const a = Math.abs(m);
  return `${m < 0 ? "-" : ""}${Math.trunc(a / 100)}.${String(a % 100).padStart(2, "0")}`;
};
