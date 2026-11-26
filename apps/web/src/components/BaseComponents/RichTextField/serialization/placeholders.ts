import type { JSONContent } from "@tiptap/core";
import { parse } from "./parse";

// Names, in order of first appearance, deduped.
export function extractPlaceholderNames(value: string): string[] {
  const names: string[] = [];
  const seen = new Set<string>();

  const walk = (node: JSONContent) => {
    if (node.type === "placeholderChip") {
      const name = node.attrs?.name;
      if (typeof name === "string" && !seen.has(name)) {
        seen.add(name);
        names.push(name);
      }
    }
    node.content?.forEach(walk);
  };

  walk(parse(value));
  return names;
}
