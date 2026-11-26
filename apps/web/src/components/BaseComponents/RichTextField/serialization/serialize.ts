import type { JSONContent } from "@tiptap/core";
import { MARK_ORDER, MARK_TAG_BY_TYPE, NAME_RE } from "./grammar";

const BLOCK_TYPES = new Set([
  "doc",
  "paragraph",
  "heading",
  "blockquote",
  "bulletList",
  "orderedList",
  "listItem",
  "codeBlock",
]);

const escapeText = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function supportedMarkTags(node: JSONContent): string[] {
  const marks = node.marks ?? [];
  const tags: string[] = [];

  for (const markType of MARK_ORDER) {
    const mark = marks.find((candidate) => candidate.type === markType);
    if (!mark) continue;

    if (markType === "link") {
      const name = mark.attrs?.href;
      if (typeof name === "string" && NAME_RE.test(name)) tags.push(name);
      continue;
    }

    tags.push(MARK_TAG_BY_TYPE[markType]);
  }

  return tags;
}

function wrap(tags: string[], inner: string): string {
  return tags.reduceRight((acc, tag) => `<${tag}>${acc}</${tag}>`, inner);
}

function serializeNode(node: JSONContent): string {
  if (node.type === "text") {
    return wrap(supportedMarkTags(node), escapeText(node.text ?? ""));
  }

  if (node.type === "hardBreak") {
    return "<br/>";
  }

  if (node.type === "placeholderChip") {
    const name = node.attrs?.name;
    return typeof name === "string" && NAME_RE.test(name) ? `{{${name}}}` : "";
  }

  if (!node.content || node.content.length === 0) return "";

  const isBlockContainer = node.content.some((child) =>
    BLOCK_TYPES.has(child.type ?? ""),
  );

  return node.content
    .map(serializeNode)
    .join(isBlockContainer ? "<br/>" : "");
}

export function serialize(doc: JSONContent): string {
  return serializeNode(doc);
}
