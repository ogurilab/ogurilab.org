import { describe, expect, it } from "vitest";
import { formatNewsDate, newsSummary } from "../theme/lib/news";
import { p, tag, text } from "./helpers";

const entry = (data: Partial<Parameters<typeof newsSummary>[0]["data"]> = {}) => ({
  data: { title: "展示しました", slug: "exhibit", blocks: [], tags: [], ...data },
});

describe("newsSummary の日付", () => {
  it("publishedAt を modifiedAt より優先する", () => {
    const summary = newsSummary(
      entry({ publishedAt: "2026-03-23T00:00:00.000Z", modifiedAt: "2026-05-01T00:00:00.000Z" }),
    );
    expect(summary.date?.toISOString()).toBe("2026-03-23T00:00:00.000Z");
  });

  it("publishedAt が無ければ modifiedAt、どちらも無ければ null", () => {
    expect(newsSummary(entry({ modifiedAt: "2026-05-01T00:00:00.000Z" })).date?.toISOString()).toBe(
      "2026-05-01T00:00:00.000Z",
    );
    expect(newsSummary(entry()).date).toBeNull();
  });
});

describe("newsSummary の説明文", () => {
  it("summary が空なら、文字のある最初の段落を使う", () => {
    const blocks = [p(tag("publish")), p(text("本文です。"))];
    expect(newsSummary(entry({ summary: " ", blocks })).description).toBe("本文です。");
  });
});

describe("formatNewsDate", () => {
  // home.astro が "/" で分割して年と月日に分けるので、この形に依存している。
  // UTC でも日本時間でも同じ日になる時刻を使う。
  it("YYYY/MM/DD (ゼロ埋め) で返す", () => {
    expect(formatNewsDate(new Date("2026-04-01T03:00:00.000Z"))).toBe("2026/04/01");
  });

  it("日付が無ければ空文字", () => {
    expect(formatNewsDate(null)).toBe("");
  });
});
