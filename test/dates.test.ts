import { describe, expect, it } from "vitest";
import { dateParts, fiscalYear, formatDay } from "../theme/lib/dates";

// 日本時間の朝に作られた投稿。UTC ではまだ前日。
const morning = "2025-06-30T19:07:05.000Z";

describe("日付は日本時間で決まる", () => {
  it("UTC では前日でも、日本時間の日付になる", () => {
    expect(dateParts(new Date(morning))).toEqual({ year: "2025", month: "07", day: "01" });
    expect(formatDay(morning)).toBe("2025-07-01");
  });

  it("#published/ で指定した日付はそのまま", () => {
    expect(formatDay("2026-03-23T00:00:00.000Z")).toBe("2026-03-23");
  });

  it("日付が無い、または読めないときは undefined", () => {
    expect(formatDay(undefined)).toBeUndefined();
    expect(formatDay("いつか")).toBeUndefined();
  });

  it("年度は日本時間の 4 月 1 日に切り替わる", () => {
    expect(fiscalYear(new Date("2026-03-31T14:59:59.000Z"))).toBe(2025);
    expect(fiscalYear(new Date("2026-03-31T15:00:00.000Z"))).toBe(2026);
  });
});
