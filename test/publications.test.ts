import { parseCollection } from "@cosense-site-kit/theme-utils";
import { describe, expect, it } from "vitest";
import { awardOf, eventOf, extrasOf, parseExtras } from "../theme/lib/publications";

const read = (yaml: string) => {
  const extras = parseExtras(yaml);
  const section = parseCollection(yaml)!.sections[0];
  const item = section.items[0];
  return {
    event: eventOf(extras, section, item),
    award: awardOf(item, extrasOf(extras, section.key, item.title).prize),
  };
};
const paper = (source: string, more = "") =>
  read(`publications:\n  - title: 論文\n    source: "${source}"\n${more}`).event;

describe("論文の発表先", () => {
  it("event: があれば、source から推測せずに使う", () => {
    expect(paper("情報処理学会研究報告, Vol.2026-DCC-43", "    event: DCC研究会\n")).toBe("DCC研究会");
  });

  it.each([
    ["第21回観光情報学会全国大会, 講演予稿集, pp.65-66", "第21回観光情報学会全国大会"],
    ["じんもんこん2025論文集, pp.233-240", "じんもんこん2025"],
    ["情報処理学会研究報告, Vol.2026-DCC-43, No.6", "第43回情報処理学会DCC研究会"],
  ])("event: が無ければ source から取り出す: %s", (source, event) => {
    expect(paper(source)).toBe(event);
  });
});

describe("受賞", () => {
  it("項目に分けた書き方を読む", () => {
    const { award } = read(
      "awards:\n  - year: 2026\n    authors: 山田, 佐藤\n    title: 論文\n    source: 全国大会 奨励賞\n    prize: 学生奨励賞\n",
    );
    expect(award).toEqual({
      name: "全国大会 奨励賞",
      prize: "学生奨励賞",
      people: "山田, 佐藤",
      paper: "論文",
      year: "2026",
    });
  });

  it("「著者: 論文名」の 1 行も読める", () => {
    const { award } = read(
      'awards:\n  - year: 2025\n    title: 第21回全国大会大会奨励賞\n    description: "山田, 佐藤: 論文"\n',
    );
    expect(award).toEqual({
      name: "第21回全国大会大会奨励賞",
      prize: "大会奨励賞",
      people: "山田, 佐藤",
      paper: "論文",
      year: "2025",
    });
  });
});

it("YAML が壊れていても例外を投げない", () => {
  expect(parseExtras("publications: [").size).toBe(0);
});
