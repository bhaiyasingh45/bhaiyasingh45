// Pure formatting helpers shared by server and client components.

// A fixed time zone keeps server and browser output identical. Without it, the YouTube
// grid (a client component) hit React hydration error #418 near midnight UTC.
const dateFormat = new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
export const formatDate = (iso: string) => {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? dateFormat.format(time) : "";
};

/** Deterministic compact numbers (1.2K, 3.4M) for counters rendered on server and client. */
export function compactNumber(n: number): string {
  if (n < 1000) return String(n);
  const [value, suffix] = n < 1_000_000 ? [n / 1000, "K"] : [n / 1_000_000, "M"];
  return `${value >= 100 ? Math.round(value) : Number(value.toFixed(1))}${suffix}`;
}
