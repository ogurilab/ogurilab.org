// Calendar dates for display. A Date is an instant; which day it falls on
// depends on the time zone, and the build machine's (UTC on GitHub Actions) is
// not the readers'. Everything shown on the site goes through here so a post
// written at 07:00 in Japan carries that day's date wherever it was built.
// `#published/YYYY-MM-DD` resolves to 00:00 UTC (09:00 in Japan), so an
// author-given date stays the day they wrote.
export const TIME_ZONE = "Asia/Tokyo";

const FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export interface DateParts {
  /** Four digits. */
  year: string;
  /** Two digits, 01–12. */
  month: string;
  /** Two digits. */
  day: string;
}

export function dateParts(d: Date): DateParts {
  const parts = Object.fromEntries(FORMAT.formatToParts(d).map((p) => [p.type, p.value]));
  return { year: parts.year, month: parts.month, day: parts.day };
}

/** 年度 (April–March) a date belongs to: 2026-03-23 is in 2025. */
export function fiscalYear(d: Date): number {
  const { year, month } = dateParts(d);
  return Number(month) >= 4 ? Number(year) : Number(year) - 1;
}

/** `YYYY-MM-DD`, or undefined for a missing or unparseable timestamp. */
export function formatDay(iso: string | undefined): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return undefined;
  const { year, month, day } = dateParts(d);
  return `${year}-${month}-${day}`;
}
