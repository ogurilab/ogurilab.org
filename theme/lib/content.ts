import type { CosenseBlock, InlineNode } from "@cosense-site-kit/core";

export interface InlineTextOptions {
  /**
   * Keep `#tag` nodes as `#name` instead of dropping them. Off by default so
   * the home page's mission line doesn't pick up a page's trailing `#publish`
   * line. Turn it on where a tag sits mid-sentence and dropping it would leave
   * a hole in the text (section leads, list items).
   */
  keepTags?: boolean;
}

/** Flatten an inline node tree to plain text. */
export function inlineText(nodes: InlineNode[], opts: InlineTextOptions = {}): string {
  let out = "";
  for (const n of nodes) {
    switch (n.type) {
      case "text":
        out += n.value;
        break;
      case "strong":
      case "emphasis":
      case "strikethrough":
      case "link":
        out += inlineText(n.children, opts);
        break;
      case "code":
      case "formula":
        out += n.value;
        break;
      case "pageLink":
        out += n.title;
        break;
      case "tag":
        if (opts.keepTags) out += `#${n.name}`;
        break;
      default:
        break;
    }
  }
  return out;
}

/** First non-empty paragraph of a page body, as plain text. */
export function firstParagraph(blocks: CosenseBlock[]): string {
  for (const b of blocks) {
    if (b.type === "paragraph") {
      const t = inlineText(b.children).trim();
      if (t) return t;
    }
  }
  return "";
}

export interface Pillar {
  title: string;
  body: string;
}

export interface AboutDigest {
  /** One-line mission: the sub-heading under the mission heading. */
  statement: string;
  /** First sentence of the paragraph after it. */
  lead: string;
  /** Each sub-heading under the vision heading, with its paragraph. */
  pillars: Pillar[];
}

/**
 * The home page's About block, drawn from the About page. `marks` is the text
 * that identifies the two top-level headings (matched case-insensitively
 * anywhere in the heading, so "OurMission" matches "mission").
 */
export function aboutDigest(
  blocks: CosenseBlock[],
  marks: { mission: string; vision: string },
): AboutDigest {
  const has = (text: string, mark: string) => text.toLowerCase().includes(mark.toLowerCase());
  let topDepth = 0;
  let section: "mission" | "vision" | null = null;
  let statement = "";
  let lead = "";
  const pillars: Pillar[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type !== "heading") continue;
    const text = inlineText(b.children).trim();
    const opens = has(text, marks.mission) ? "mission" : has(text, marks.vision) ? "vision" : null;
    // Inside a section, a deeper heading that happens to contain the word is
    // still that section's content.
    if (opens && (section === null || b.depth <= topDepth)) {
      topDepth = b.depth;
      section = opens;
      continue;
    }
    if (b.depth <= topDepth) {
      section = null; // the next top-level section
      continue;
    }
    const next = blocks[i + 1];
    const body = next?.type === "paragraph" ? inlineText(next.children).trim() : "";
    if (section === "mission" && !statement) {
      statement = text;
      lead = body.split(/(?<=。)/)[0] ?? "";
    } else if (section === "vision") {
      pillars.push({ title: text, body });
    }
  }
  return { statement, lead, pillars };
}
