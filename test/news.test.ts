import { describe, expect, it } from "vitest";
import { formatNewsDate, isTalk, newsSummary } from "../theme/lib/news";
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
  it("YYYY/MM/DD (ゼロ埋め) で返す", () => {
    expect(formatNewsDate(new Date("2026-04-01T03:00:00.000Z"))).toBe("2026/04/01");
  });

  it("UTC では前日でも、日本時間の日付で返す", () => {
    expect(formatNewsDate(new Date("2025-06-30T19:07:05.000Z"))).toBe("2025/07/01");
  });

  it("日付が無ければ空文字", () => {
    expect(formatNewsDate(null)).toBe("");
  });
});

describe("isTalk", () => {
  const talk = (title: string, tags: string[] = []) =>
    isTalk(newsSummary(entry({ title, tags })), "対外発表");

  it("タグか「発表しました」で発表とみなす", () => {
    expect(talk("学会誌に寄稿しました", ["対外発表"])).toBe(true);
    expect(talk("全国大会にて発表しました「論文」")).toBe(true);
  });

  it("名前に「発表」が入るだけの行事は含めない", () => {
    expect(talk("2025年度卒研卒制発表会（2026-02-09）")).toBe(false);
  });
});
