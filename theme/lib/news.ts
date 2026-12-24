import type { CosenseBlock } from "@cosense-site-kit/core";
import { hasTag, isPublicTag } from "@cosense-site-kit/theme-utils";
import { firstParagraph } from "./content";
import { dateParts } from "./dates";

export interface NewsSummary {
  title: string;
  slug: string;
  description: string;
  date: Date | null;
  /** First image in the page body (core's resolved `image`), used as the
   *  list thumbnail. Absent when the page has no images. */
  image?: string;
  /** Public tags on the page (control/date tags filtered out). The news tag
   *  itself stays in here — strip it at the call site if it's redundant. */
  tags: string[];
}

export function newsSummary(entry: {
  data: {
    title: string;
    slug: string;
    summary?: string;
    blocks: CosenseBlock[];
    publishedAt?: string;
    modifiedAt?: string;
    image?: string;
    tags: string[];
  };
}): NewsSummary {
  const description = entry.data.summary?.trim() || firstParagraph(entry.data.blocks);
  // Resolved display dates: publishedAt honours a `#published/YYYY-MM-DD` tag
  // and falls back to the Cosense created timestamp (see core's page schema).
  const iso = entry.data.publishedAt ?? entry.data.modifiedAt ?? null;
  return {
    title: entry.data.title,
    slug: entry.data.slug,
    description,
    date: iso ? new Date(iso) : null,
    image: entry.data.image?.trim() || undefined,
    tags: entry.data.tags.filter(isPublicTag),
  };
}

/** `YYYY/MM/DD`; the home page splits it on "/". */
export function formatNewsDate(d: Date | null): string {
  if (!d) return "";
  const { year, month, day } = dateParts(d);
  return `${year}/${month}/${day}`;
}

/**
 * Whether a post reports a talk or paper: it carries the talks tag, or — for
 * posts not tagged yet — its title says so ("…にて発表しました「…」"). An event
 * merely named "…発表会" is not a talk.
 */
export function isTalk(news: NewsSummary, tag: string): boolean {
  return hasTag(news.tags, tag) || /発表しました/.test(news.title);
}
