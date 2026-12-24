import { describe, expect, it } from "vitest";
import { splitSections } from "../theme/lib/sections";
import { h, image, li, link, p, pageLink, strong, tag, text } from "./helpers";

// 期待する挙動の正本は docs/sections-template.md。
const only = (...blocks: Parameters<typeof splitSections>[0]) => {
  const sections = splitSections([h(1, "見出し"), ...blocks]);
  expect(sections).toHaveLength(1);
  return sections[0];
};

describe("セクションの切り方", () => {
  it("いちばん浅い見出しで切り、深い見出しは本文に残す", () => {
    const sections = splitSections([
      p(text("前書き")),
      h(2, "A"),
      p(text("本文")),
      h(3, "小見出し"),
      h(2, "B"),
    ]);
    expect(sections.map((s) => s.title)).toEqual(["", "A", "B"]);
    expect(sections[1].blocks).toEqual([p(text("本文")), h(3, "小見出し")]);
  });

  it("見出しが無いページでは、単独行の太字を見出しの代わりにする", () => {
    const sections = splitSections([p(strong("教員")), p(text("本文")), p(strong("学生"))]);
    expect(sections.map((s) => s.title)).toEqual(["教員", "学生"]);
  });

  it("見出しがあるページでは、太字の行は本文のまま", () => {
    const section = only(p(strong("強調")));
    expect(section.blocks).toEqual([p(strong("強調"))]);
  });

  it("文中の太字は見出しにしない", () => {
    const sections = splitSections([p(strong("強調"), text("を含む文"))]);
    expect(sections.map((s) => s.title)).toEqual([""]);
  });
});

describe("レイアウトの自動判定", () => {
  it("画像があってリストが無ければ hero", () => {
    const section = only(image("https://example.com/a.png"), p(text("説明")));
    expect(section.layout).toBe("hero");
    expect(section.images.map((i) => i.url)).toEqual(["https://example.com/a.png"]);
    expect(section.lead).toBeUndefined();
    expect(section.blocks).toEqual([p(text("説明"))]);
  });

  it("カンマ区切りの 1 行は chips (半角・全角どちらの区切りでも)", () => {
    const section = only(li(1, text("3Dプリンタ, レーザーカッター、VRデバイス")));
    expect(section.layout).toBe("chips");
    expect(section.items.map((i) => i.title)).toEqual([
      "3Dプリンタ",
      "レーザーカッター",
      "VRデバイス",
    ]);
  });

  it("リンクで始まる項目があれば cards", () => {
    const section = only(
      li(1, pageLink("展示"), text(" 紹介しました。")),
      li(1, link("https://example.com")),
    );
    expect(section.layout).toBe("cards");
    expect(section.items).toEqual([
      { title: "展示", page: "展示", body: "紹介しました。" },
      { title: "https://example.com", href: "https://example.com", body: undefined },
    ]);
  });

  it("説明文のある項目があれば numbered", () => {
    const section = only(li(1, strong("保存"), text("：3D で残す")));
    expect(section.layout).toBe("numbered");
    expect(section.items).toEqual([{ title: "保存", body: "3D で残す" }]);
  });

  it("1 段下げた行は、上の項目の説明になる", () => {
    const section = only(li(1, strong("LINE Bot")), li(2, text("一文目")), li(2, text("二文目")));
    expect(section.items).toEqual([{ title: "LINE Bot", body: "一文目 二文目" }]);
  });

  it("ふつうの箇条書きは本文のまま残す", () => {
    const list = [li(1, text("起動する")), li(1, text("押す"))];
    const section = only(...list);
    expect(section.layout).toBe("prose");
    expect(section.blocks).toEqual(list);
  });
});

describe("タグでの上書き", () => {
  it("レイアウト名のタグ行が自動判定に勝ち、ページには出ない", () => {
    const section = only(p(tag("chips")), li(1, pageLink("Research")), li(1, pageLink("News")));
    expect(section.layout).toBe("chips");
    expect(section.blocks).toEqual([]);
  });

  it("レイアウト名でないタグの行は残す", () => {
    const section = only(p(tag("publish")));
    expect(section.layout).toBe("prose");
    expect(section.blocks).toEqual([p(tag("publish"))]);
  });

  it("#hero を付けてもリストは消えない", () => {
    const section = only(p(tag("hero")), li(1, text("項目")));
    expect(section.layout).toBe("hero");
    expect(section.blocks).toEqual([li(1, text("項目"))]);
  });
});

describe("説明文 (lead)", () => {
  it("リストの前の 1 段落を説明文にし、文中のタグも落とさない", () => {
    const section = only(p(text("今年の "), tag("展示"), text(" です")), li(1, pageLink("A")));
    expect(section.lead).toBe("今年の #展示 です");
    expect(section.blocks).toEqual([]);
  });

  it("リストが無ければ段落は本文のまま", () => {
    const section = only(p(text("本文")));
    expect(section.lead).toBeUndefined();
    expect(section.blocks).toEqual([p(text("本文"))]);
  });
});
