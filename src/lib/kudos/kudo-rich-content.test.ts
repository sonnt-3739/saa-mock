import { describe, expect, it } from "vitest";
import {
  isSafeLinkHref,
  kudoContentPlainText,
  kudoMentionIds,
  plainTextToKudoContent,
  resolveKudoMentions,
  sanitizeKudoContent,
} from "./kudo-rich-content";

const ID = "7f1d2c3b-4a5e-4f60-8a7b-9c0d1e2f3a4b";
const text = (value: string, marks?: unknown[]) => ({ type: "text", text: value, ...(marks ? { marks } : {}) });
const doc = (...content: unknown[]) => ({ type: "doc", content });
const para = (...content: unknown[]) => ({ type: "paragraph", content });

describe("isSafeLinkHref", () => {
  it.each(["https://example.com", "http://a.vn/x?y=1"])("accepts %s", (href) => expect(isSafeLinkHref(href)).toBe(true));
  it.each(["javascript:alert(1)", "JAVASCRIPT:alert(1)", "data:text/html,x", "//evil.com", "/relative", "ftp://a.b", "", 42])(
    "rejects %j",
    (href) => expect(isSafeLinkHref(href)).toBe(false),
  );
  it("rejects hrefs longer than 2048 characters", () => {
    expect(isSafeLinkHref(`https://a.vn/${"x".repeat(2048)}`)).toBe(false);
  });
});

describe("sanitizeKudoContent", () => {
  it("keeps the allowed marks, list, quote and mention", () => {
    const input = doc(
      para(text("b", [{ type: "bold" }, { type: "italic" }, { type: "strike" }]), { type: "mention", attrs: { id: ID, label: "Hiệp" } }),
      { type: "orderedList", content: [{ type: "listItem", content: [para(text("item"))] }] },
      { type: "blockquote", content: [para(text("q"))] },
    );
    expect(sanitizeKudoContent(input)).toEqual(input);
  });

  it("drops an unsafe link mark but keeps the text", () => {
    const out = sanitizeKudoContent(doc(para(text("x", [{ type: "link", attrs: { href: "javascript:alert(1)" } }]))));
    expect(out).toEqual(doc(para(text("x"))));
  });

  it("keeps only the href of a safe link (no target/onclick/class attrs)", () => {
    const out = sanitizeKudoContent(
      doc(para(text("x", [{ type: "link", attrs: { href: "https://a.vn", target: "_self", onclick: "x()", class: "c" } }]))),
    );
    expect(out).toEqual(doc(para(text("x", [{ type: "link", attrs: { href: "https://a.vn" } }]))));
  });

  it("drops unknown node types, unknown marks and mentions with a non-uuid id", () => {
    const out = sanitizeKudoContent(
      doc(
        { type: "heading", content: [text("h")] },
        { type: "image", attrs: { src: "https://x" } },
        para(text("y", [{ type: "code" }]), { type: "mention", attrs: { id: "1 or 1=1", label: "x" } }, { type: "html", text: "<b>" }),
      ),
    );
    expect(out).toEqual(doc(para(text("y"))));
  });

  it("rejects a root that is not a doc", () => {
    expect(sanitizeKudoContent({ type: "paragraph" })).toBeNull();
    expect(sanitizeKudoContent("doc")).toBeNull();
    expect(sanitizeKudoContent(null)).toBeNull();
  });

  it("rejects documents over the node budget", () => {
    const many = Array.from({ length: 3001 }, () => para(text("a")));
    expect(sanitizeKudoContent(doc(...many))).toBeNull();
  });

  it("drops blocks nested deeper than the limit", () => {
    let node: unknown = para(text("deep"));
    for (let i = 0; i < 12; i++) node = { type: "blockquote", content: [node] };
    expect(sanitizeKudoContent(doc(node))).toEqual(doc());
  });
});

describe("kudoContentPlainText", () => {
  it("joins blocks with newlines and renders mentions as @label", () => {
    const content = sanitizeKudoContent(
      doc(para(text("Hi "), { type: "mention", attrs: { id: ID, label: "Hiệp" } }), { type: "hardBreak" }, para(text("two"))),
    );
    expect(content && kudoContentPlainText(content)).toBe("Hi @Hiệp\ntwo");
  });

  it("round-trips plain text", () => {
    expect(kudoContentPlainText(plainTextToKudoContent("a\n\nb"))).toBe("a\n\nb");
  });
});

describe("mentions", () => {
  const OTHER = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
  const input = sanitizeKudoContent(
    doc(
      para({ type: "mention", attrs: { id: ID, label: "CEO" } }, text(" hi ")),
      { type: "blockquote", content: [para({ type: "mention", attrs: { id: OTHER, label: "Ghost" } })] },
    ),
  )!;

  it("lists the unique mentioned profile ids, nested ones included", () => {
    expect(kudoMentionIds(input).sort()).toEqual([ID, OTHER].sort());
  });

  it("replaces each label with the real name and turns unknown ids into plain text", () => {
    const out = resolveKudoMentions(input, new Map([[ID, "Đỗ Hoàng Hiệp"]]));
    expect(out).toEqual(
      doc(
        para({ type: "mention", attrs: { id: ID, label: "Đỗ Hoàng Hiệp" } }, text(" hi ")),
        { type: "blockquote", content: [para(text("@Ghost"))] },
      ),
    );
  });
});
