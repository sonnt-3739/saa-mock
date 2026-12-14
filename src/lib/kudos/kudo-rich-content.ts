export type KudoMark =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "strike" }
  | { type: "link"; attrs: { href: string } };

export type KudoInlineNode =
  | { type: "text"; text: string; marks?: KudoMark[] }
  | { type: "hardBreak" }
  | { type: "mention"; attrs: { id: string; label: string } };

export type KudoBlockNode =
  | { type: "paragraph"; content?: KudoInlineNode[] }
  | { type: "orderedList"; content: KudoListItemNode[] }
  | { type: "blockquote"; content: KudoBlockNode[] };

export type KudoListItemNode = { type: "listItem"; content: KudoBlockNode[] };

export type KudoContentDoc = { type: "doc"; content: KudoBlockNode[] };

const MAX_DEPTH = 8;
const MAX_NODES = 3000;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Budget = { nodes: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSafeLinkHref(href: unknown): href is string {
  if (typeof href !== "string" || href.length < 5 || href.length > 2048) return false;
  try {
    const url = new URL(href);
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.length > 0;
  } catch {
    return false;
  }
}

function sanitizeMarks(raw: unknown): KudoMark[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const marks: KudoMark[] = [];
  for (const mark of raw) {
    if (!isRecord(mark)) continue;
    if (mark.type === "bold" || mark.type === "italic" || mark.type === "strike") {
      if (!marks.some((m) => m.type === mark.type)) marks.push({ type: mark.type });
    } else if (mark.type === "link" && isRecord(mark.attrs) && isSafeLinkHref(mark.attrs.href)) {
      if (!marks.some((m) => m.type === "link")) marks.push({ type: "link", attrs: { href: mark.attrs.href } });
    }
  }
  return marks.length > 0 ? marks : undefined;
}

function sanitizeInline(raw: unknown, budget: Budget): KudoInlineNode | null {
  if (!isRecord(raw) || --budget.nodes < 0) return null;
  if (raw.type === "text" && typeof raw.text === "string" && raw.text.length > 0) {
    const marks = sanitizeMarks(raw.marks);
    return marks ? { type: "text", text: raw.text, marks } : { type: "text", text: raw.text };
  }
  if (raw.type === "hardBreak") return { type: "hardBreak" };
  if (raw.type === "mention" && isRecord(raw.attrs)) {
    const { id, label } = raw.attrs;
    if (typeof id === "string" && UUID_PATTERN.test(id) && typeof label === "string" && label.trim()) {
      return { type: "mention", attrs: { id, label: label.trim().slice(0, 100) } };
    }
  }
  return null;
}

function sanitizeChildren<T>(raw: unknown, map: (child: unknown) => T | null): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(map).filter((child): child is T => child !== null);
}

function sanitizeBlock(raw: unknown, depth: number, budget: Budget): KudoBlockNode | null {
  if (!isRecord(raw) || depth > MAX_DEPTH || --budget.nodes < 0) return null;
  if (raw.type === "paragraph") {
    const content = sanitizeChildren(raw.content, (c) => sanitizeInline(c, budget));
    return content.length > 0 ? { type: "paragraph", content } : { type: "paragraph" };
  }
  if (raw.type === "blockquote") {
    const content = sanitizeChildren(raw.content, (c) => sanitizeBlock(c, depth + 1, budget));
    return content.length > 0 ? { type: "blockquote", content } : null;
  }
  if (raw.type === "orderedList") {
    const content = sanitizeChildren(raw.content, (item): KudoListItemNode | null => {
      if (!isRecord(item) || item.type !== "listItem" || --budget.nodes < 0) return null;
      const blocks = sanitizeChildren(item.content, (c) => sanitizeBlock(c, depth + 2, budget));
      return blocks.length > 0 ? { type: "listItem", content: blocks } : null;
    });
    return content.length > 0 ? { type: "orderedList", content } : null;
  }
  return null;
}

export function sanitizeKudoContent(raw: unknown): KudoContentDoc | null {
  if (!isRecord(raw) || raw.type !== "doc") return null;
  const budget: Budget = { nodes: MAX_NODES };
  const content = sanitizeChildren(raw.content, (c) => sanitizeBlock(c, 1, budget));
  if (budget.nodes < 0) return null;
  return { type: "doc", content };
}

function inlineText(node: KudoInlineNode): string {
  if (node.type === "text") return node.text;
  if (node.type === "hardBreak") return "\n";
  return `@${node.attrs.label}`;
}

function blockText(node: KudoBlockNode): string {
  if (node.type === "paragraph") return (node.content ?? []).map(inlineText).join("");
  if (node.type === "blockquote") return node.content.map(blockText).join("\n");
  return node.content.map((item) => item.content.map(blockText).join("\n")).join("\n");
}

export function kudoContentPlainText(doc: KudoContentDoc): string {
  return doc.content.map(blockText).join("\n");
}

export function plainTextToKudoContent(text: string): KudoContentDoc {
  return {
    type: "doc",
    content: text.split("\n").map((line) =>
      line ? { type: "paragraph", content: [{ type: "text", text: line }] } : { type: "paragraph" },
    ),
  };
}

function mapInline(
  blocks: KudoBlockNode[],
  fn: (node: KudoInlineNode) => KudoInlineNode,
): KudoBlockNode[] {
  return blocks.map((block): KudoBlockNode => {
    if (block.type === "paragraph") return block.content ? { ...block, content: block.content.map(fn) } : block;
    if (block.type === "blockquote") return { ...block, content: mapInline(block.content, fn) };
    return { ...block, content: block.content.map((item) => ({ ...item, content: mapInline(item.content, fn) })) };
  });
}

export function kudoMentionIds(doc: KudoContentDoc): string[] {
  const ids = new Set<string>();
  mapInline(doc.content, (node) => {
    if (node.type === "mention") ids.add(node.attrs.id);
    return node;
  });
  return [...ids];
}

export function resolveKudoMentions(doc: KudoContentDoc, names: Map<string, string>): KudoContentDoc {
  return {
    type: "doc",
    content: mapInline(doc.content, (node) => {
      if (node.type !== "mention") return node;
      const name = names.get(node.attrs.id);
      return name ? { type: "mention", attrs: { id: node.attrs.id, label: name } } : { type: "text", text: `@${node.attrs.label}` };
    }),
  };
}
