import type { SiteStructure } from "@cosense-site-kit/core";
import { describe, expect, it } from "vitest";
import { aboutDigest } from "../theme/lib/content";
import { navGloss } from "../theme/lib/nav-gloss";
import { aboutSource, siteLabels, talksTag } from "../theme/lib/site-options";
import { h, p, text } from "./helpers";

const site = (extra: Record<string, unknown> = {}) =>
  ({ nav: [], featured: [], redirects: {}, templates: {}, ...extra }) as SiteStructure;

describe(".site の labels", () => {
  it("書いた項目だけを置き換え、残りは既定のまま", () => {
    const labels = siteLabels(site({ labels: { home_news: "お知らせ", home_gallery: null } }));
    expect(labels.home_news).toBe("お知らせ");
    expect(labels.home_gallery).toBe("研究室の様子");
  });

  it("labels がマッピングでなくても既定で動く", () => {
    expect(siteLabels(site({ labels: "x" })).contact_title).toBe("お問い合わせ");
  });

  it("nav はナビの訳を大文字小文字を問わず置き換える", () => {
    const { nav } = siteLabels(site({ labels: { nav: { About: "ラボ紹介" } } }));
    expect(navGloss("about", "/About", "/", nav)).toEqual({ text: "ラボ紹介", lang: "ja" });
    expect(navGloss("Research", "/Research", "/", nav)?.text).toBe("研究");
  });
});

describe("トップの About 欄", () => {
  const blocks = [
    h(1, "私たちの理念"),
    h(2, "文化を大切にする"),
    p(text("一文目。二文目。")),
    h(1, "取り組みの柱"),
    h(2, "支える"),
    p(text("説明")),
    h(1, "活動"),
    h(2, "対象外"),
  ];

  it("見出しの名前を .site で指定できる", () => {
    const marks = aboutSource(site({ about: { mission: "理念", vision: "柱" } }));
    expect(aboutDigest(blocks, marks)).toEqual({
      statement: "文化を大切にする",
      lead: "一文目。",
      pillars: [{ title: "支える", body: "説明" }],
    });
  });

  it("指定が無ければナビの About のページと Mission / Vision を使う", () => {
    expect(aboutSource(site({ nav: [{ label: "About", page: "研究室" }] }))).toEqual({
      page: "研究室",
      mission: "mission",
      vision: "vision",
    });
  });
});

it("発表のタグは talks.tag で変えられる", () => {
  expect(talksTag(site())).toBe("対外発表");
  expect(talksTag(site({ talks: { tag: "発表" } }))).toBe("発表");
});
