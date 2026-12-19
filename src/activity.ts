export type Period = "month" | "week" | "day";

const melbourne = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Australia/Melbourne", year: "numeric", month: "2-digit", day: "2-digit",
});

export function pushDay(timestamp: string): string {
  const time = Date.parse(timestamp);
  return Number.isFinite(time) ? melbourne.format(time) : "Unknown";
}

// Once the Melbourne calendar day is known, use UTC for civil date arithmetic.
// This keeps the start of the week independent of the browser and DST.
export function periodKey(day: string, period: Period): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    // Earlier cached scans used Australian short dates with no time zone.
    if (!/^\d{1,2} [A-Za-z]{3,4} \d{4}$/.test(day)) return "";
    const previous = Date.parse(day + " 00:00 UTC");
    if (!Number.isFinite(previous)) return "";
    day = new Date(previous).toISOString().slice(0, 10);
  }
  const date = new Date(day + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) return "";
  if (period === "month") return day.slice(0, 7);
  if (period === "day") return day;
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}

export function periodLabel(key: string, period: Period): string {
  const date = new Date((period === "month" ? key + "-01" : key) + "T00:00:00Z");
  const label = date.toLocaleDateString("en-AU", {
    timeZone: "UTC", day: period === "month" ? undefined : "numeric",
    month: "short", year: "numeric",
  });
  return period === "week" ? "Week of " + label : label;
}
