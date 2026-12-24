import type { CosenseBlock, InlineNode } from "@cosense-site-kit/core";

// Cosense の記法を core がパースした後の形を、短く書くためのビルダー。
export const text = (value: string): InlineNode => ({ type: "text", value });
export const strong = (value: string): InlineNode => ({ type: "strong", children: [text(value)] });
export const tag = (name: string): InlineNode => ({ type: "tag", name });
export const pageLink = (title: string): InlineNode => ({ type: "pageLink", title, exists: true });
export const link = (href: string, label = ""): InlineNode => ({
  type: "link",
  href,
  children: label ? [text(label)] : [],
});

export const p = (...children: InlineNode[]): CosenseBlock => ({ type: "paragraph", children });
export const h = (depth: 1 | 2 | 3, title: string): CosenseBlock => ({
  type: "heading",
  depth,
  children: [text(title)],
});
export const li = (depth: number, ...children: InlineNode[]): CosenseBlock => ({
  type: "list",
  depth,
  children,
});
export const image = (url: string): CosenseBlock => ({ type: "image", url }) as CosenseBlock;
export const code = (filename: string, value: string): CosenseBlock =>
  ({ type: "code", filename, value }) as CosenseBlock;
