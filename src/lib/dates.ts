// Date helpers. All deadline math works on calendar days at local midnight.

const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addDays(d: Date, n: number): Date {
  const x = startOfDay(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Whole calendar days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

type Anchor = "EFFECTIVE" | "CLOSING" | "NONE";

/**
 * Due date for a template step. Returns null when the step has no anchor or
 * the anchor date is not known yet.
 */
export function computeDueDate(
  step: { anchor: Anchor | string; offsetDays: number | null },
  dates: { effectiveDate: Date | null; closingDate: Date | null },
): Date | null {
  if (step.offsetDays == null) return null;
  if (step.anchor === "EFFECTIVE" && dates.effectiveDate) return addDays(dates.effectiveDate, step.offsetDays);
  if (step.anchor === "CLOSING" && dates.closingDate) return addDays(dates.closingDate, step.offsetDays);
  return null;
}

/** "Today", "Tomorrow", "3 days ago", "in 5 days". */
export function relativeDay(due: Date, today: Date = new Date()): string {
  const n = daysBetween(today, due);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return n < 0 ? `${-n} days ago` : `in ${n} days`;
}

export type Bucket = "overdue" | "today" | "week" | "later" | "none";

/** Where an open item goes on the home page. "This week" = the next 7 days. */
export function bucketFor(due: Date | null, today: Date = new Date()): Bucket {
  if (!due) return "none";
  const n = daysBetween(today, due);
  if (n < 0) return "overdue";
  if (n === 0) return "today";
  if (n <= 7) return "week";
  return "later";
}

export function formatShort(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatWeekday(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

export function formatLong(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export function formatMoney(dollars: number | null | undefined): string {
  if (dollars == null) return "Not set";
  return "$" + dollars.toLocaleString("en-US");
}
