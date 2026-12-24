import type { CollectionItem, CollectionSection } from "@cosense-site-kit/theme-utils";
import { parse as parseYaml } from "yaml";

// Publications data on top of theme-utils' generic `parseCollection`.
//
// Two fields are read from the YAML when present, and inferred from the way
// the text is written when not:
//   event — on a paper: the meeting it was presented at (the list's heading)
//   prize — on an award: the prize alone, without the meeting's name

/** Per-item fields `parseCollection` drops, looked up by item title. */
export interface ItemExtras {
  event?: string;
  prize?: string;
}

/** section key → item title → extras */
export type Extras = Map<string, Map<string, ItemExtras>>;

const str = (v: unknown): string | undefined =>
  typeof v === "string" && v.trim() ? v.trim() : undefined;

export function parseExtras(yamlText: string): Extras {
  const out: Extras = new Map();
  let raw: unknown;
  try {
    raw = parseYaml(yamlText);
  } catch {
    return out;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [key, list] of Object.entries(raw)) {
    if (!Array.isArray(list)) continue;
    const items = new Map<string, ItemExtras>();
    for (const item of list) {
      const title = str(item?.title);
      const event = str(item?.event);
      const prize = str(item?.prize);
      if (title && (event || prize)) items.set(title, { event, prize });
    }
    if (items.size > 0) out.set(key, items);
  }
  return out;
}

export const extrasOf = (extras: Extras, sectionKey: string, title: string): ItemExtras =>
  extras.get(sectionKey)?.get(title.trim()) ?? {};

export interface Award {
  name: string;
  /** The prize alone; the paper list shows it under the event's name. */
  prize: string;
  people: string;
  paper: string;
  year: string;
}

/**
 * An award, written either as fields (`source`: award name, `authors`,
 * `title`: paper) or as an entry whose description reads "<people>: <paper>".
 */
export function awardOf(item: CollectionItem, prize?: string): Award {
  const name = item.kind === "citation" ? (item.source ?? item.title) : item.title;
  let people = "";
  let paper = "";
  if (item.kind === "citation") {
    people = item.authors ?? "";
    paper = item.title.trim();
  } else {
    const text = item.description ?? "";
    const at = text.search(/[:：]/);
    people = at > 0 ? text.slice(0, at).trim() : "";
    paper = (at > 0 ? text.slice(at + 1) : text).trim();
  }
  const when = `${item.kind === "citation" ? (item.year ?? "") : ""} ${item.label ?? ""} ${name}`;
  return { name, prize: prize ?? prizeOnly(name), people, paper, year: when.match(/20\d\d/)?.[0] ?? "" };
}

// "ECシンポジウム2026 企業賞ミックウェア賞" → "企業賞ミックウェア賞",
// "観光情報学会第21回全国大会大会奨励賞" → "大会奨励賞".
export function prizeOnly(name: string): string {
  const t = name.trim();
  if (/\s/.test(t)) return t.split(/\s+/).pop() ?? t;
  return t.match(/(大会[^大]*賞|[^会]+賞)$/)?.[1] ?? t;
}

/**
 * The event a citation was presented at, from its source:
 * "第21回観光情報学会全国大会, 講演予稿集, pp.65-66" → "第21回観光情報学会全国大会".
 * A trailing "論文集" / "予稿集" is dropped, and a meeting code in the volume
 * ("Vol.2026-DCC-43") is kept so different meetings of one society stay apart.
 */
export function eventFromSource(source?: string): string {
  if (!source) return "";
  const [head = "", ...rest] = source.split(/\s*[,，]\s*/);
  const event = head.match(/^(.+?)(講演)?(論文集|予稿集|講演集)$/)?.[1] ?? head;
  const code = rest.join(" ").match(/Vol\.\s*\d{4}-([A-Z]{2,})-(\d+)/);
  if (!code) return event.trim();
  // "情報処理学会研究報告, Vol.2026-DCC-43" → "第43回情報処理学会DCC研究会"
  if (/研究報告$/.test(event)) {
    return `第${code[2]}回${event.replace(/研究報告$/, "")}${code[1]}研究会`.trim();
  }
  return `${event}（${code[1]}-${code[2]}）`.trim();
}

export function eventOf(extras: Extras, section: CollectionSection, item: CollectionItem): string {
  if (item.kind !== "citation") return "";
  return extrasOf(extras, section.key, item.title).event ?? eventFromSource(item.source);
}
