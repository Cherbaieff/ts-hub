import type { JSONContent } from "@tiptap/core";
import type { ReactNode } from "react";
import { parse } from "./serialization/parse";

function renderNode(node: JSONContent, key: string): ReactNode {
  if (node.type === "text") {
    let content: ReactNode = node.text ?? "";
    const marks = node.marks ?? [];

    if (marks.some((mark) => mark.type === "underline")) {
      content = <u>{content}</u>;
    }
    if (marks.some((mark) => mark.type === "italic")) {
      content = <em>{content}</em>;
    }
    if (marks.some((mark) => mark.type === "bold")) {
      content = <strong>{content}</strong>;
    }
    if (marks.some((mark) => mark.type === "link")) {
      content = (
        <span className="rounded-md bg-link-chip px-1 italic text-link-chip-foreground underline">
          {content}
        </span>
      );
    }

    return <span key={key}>{content}</span>;
  }

  if (node.type === "hardBreak") {
    return <br key={key} />;
  }

  if (node.type === "placeholderChip") {
    const name = (node.attrs?.name as string) ?? "";
    return (
      <span
        key={key}
        className="inline-flex rounded-md bg-placeholder-chip px-1 font-mono text-xs text-placeholder-chip-foreground"
      >
        {`{{${name}}}`}
      </span>
    );
  }

  return (
    <span key={key}>
      {node.content?.map((child, index) =>
        renderNode(child, `${key}-${index}`),
      )}
    </span>
  );
}

type RichTextPreviewProps = {
  value: string;
};

export function RichTextPreview({ value }: RichTextPreviewProps) {
  return <>{renderNode(parse(value), "root")}</>;
}
