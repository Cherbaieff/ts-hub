import type { JSONContent } from "@tiptap/core";
import { parse } from "./parse";

function plainTextNode(node: JSONContent): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";

  if (node.type === "placeholderChip") {
    const name = node.attrs?.name;
    return typeof name === "string" ? `{{${name}}}` : "";
  }

  return (node.content ?? []).map(plainTextNode).join("");
}

export function toPlainText(value: string): string {
  return plainTextNode(parse(value));
}
