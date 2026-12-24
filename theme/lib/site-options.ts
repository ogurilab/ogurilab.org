import type { SiteStructure } from "@cosense-site-kit/core";

// Theme settings an author can write in `.site` (code:site.yaml) on top of the
// ones the framework defines. All optional; the defaults reproduce the site as
// it looks without them. The framework passes unknown top-level keys through
// unvalidated, so every value is checked here before use.
//
//   labels:                 # headings and captions
//     home_news: 最近の活動
//     nav: { About: 研究室について }
//   about: { page: About, mission: Mission, vision: Vision }
//   talks: { tag: 対外発表 }

const LABEL_DEFAULTS = {
  /** Home: caption under "News". */
  home_news: "最近の活動",
  /** Home: caption under "About". */
  home_about: "研究室について",
  /** Home: caption under "Gallery". */
  home_gallery: "研究室の様子",
  /** Contact page: the page heading. */
  contact_title: "お問い合わせ",
  /** News page: caption, and the page's meta description. */
  news_caption: "研究室の活動",
  news_description: "ニュース・お知らせ",
  /** Gallery page: caption, and the page's meta description. */
  gallery_caption: "研究室の記録",
  gallery_description: "研究室の活動・発表で使われた画像のアーカイブ",
};

export type SiteLabels = typeof LABEL_DEFAULTS & {
  /** Loading screen: the line under the site title. */
  intro?: string;
  /** Second-language gloss per nav label, over the built-in ones. */
  nav: Record<string, string>;
};

const record = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const str = (v: unknown): string | undefined =>
  (typeof v === "string" || typeof v === "number") && String(v).trim() ? String(v).trim() : undefined;

const setting = (structure: SiteStructure, key: string) =>
  record((structure as Record<string, unknown>)[key]);

export function siteLabels(structure: SiteStructure): SiteLabels {
  const given = setting(structure, "labels");
  const labels = { ...LABEL_DEFAULTS };
  for (const key of Object.keys(labels) as (keyof typeof labels)[]) {
    labels[key] = str(given[key]) ?? labels[key];
  }
  const nav: Record<string, string> = {};
  for (const [label, gloss] of Object.entries(record(given.nav))) {
    const text = str(gloss);
    if (text) nav[label.trim().toLowerCase()] = text;
  }
  return { ...labels, intro: str(given.intro), nav };
}

export interface AboutSource {
  /** Cosense title of the page the home page's About block is drawn from. */
  page: string;
  /** Text that marks the mission / vision headings (case-insensitive, partial). */
  mission: string;
  vision: string;
}

export function aboutSource(structure: SiteStructure): AboutSource {
  const given = setting(structure, "about");
  const navItem = structure.nav.find((item) => /^about$/i.test(item.label.trim()) && "page" in item);
  return {
    page: str(given.page) ?? (navItem && "page" in navItem ? navItem.page : "About"),
    mission: str(given.mission) ?? "mission",
    vision: str(given.vision) ?? "vision",
  };
}

/** Tag marking the news posts that report a talk or paper. */
export function talksTag(structure: SiteStructure): string {
  return str(setting(structure, "talks").tag) ?? "対外発表";
}
