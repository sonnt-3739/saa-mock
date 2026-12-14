import Link from "next/link";
import type { ReactNode } from "react";
import type { KudoBlockNode, KudoContentDoc, KudoInlineNode } from "@/lib/kudos/kudo-rich-content";

const linkClass = "relative z-10 text-[#E46060] underline underline-offset-2 hover:opacity-80";

function renderInline(node: KudoInlineNode, key: number): ReactNode {
  if (node.type === "hardBreak") return <br key={key} />;
  if (node.type === "mention") {
    return (
      <Link key={key} href="/profile" data-type="mention" data-id={node.attrs.id} className={linkClass}>
        @{node.attrs.label}
      </Link>
    );
  }
  let content: ReactNode = node.text;
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") content = <strong>{content}</strong>;
    else if (mark.type === "italic") content = <em>{content}</em>;
    else if (mark.type === "strike") content = <s>{content}</s>;
  }
  const link = node.marks?.find((mark) => mark.type === "link");
  if (link?.type === "link") {
    return (
      <a key={key} href={link.attrs.href} target="_blank" rel="noopener noreferrer nofollow ugc" className={linkClass}>
        {content}
      </a>
    );
  }
  return <span key={key}>{content}</span>;
}

function renderBlock(node: KudoBlockNode, key: number): ReactNode {
  if (node.type === "paragraph") {
    return <p key={key}>{node.content?.length ? node.content.map(renderInline) : <br />}</p>;
  }
  if (node.type === "blockquote") {
    return (
      <blockquote key={key} className="border-l-4 border-[#998C5F] pl-3 italic">
        {node.content.map(renderBlock)}
      </blockquote>
    );
  }
  return (
    <ol key={key} className="list-decimal pl-6">
      {node.content.map((item, i) => (
        <li key={i}>{item.content.map(renderBlock)}</li>
      ))}
    </ol>
  );
}

export function KudoRichContentView({ doc }: { doc: KudoContentDoc }) {
  return <>{doc.content.map(renderBlock)}</>;
}
