import type { JSONContent } from "@tiptap/core";
import { NAME_RE, markForTag, type MarkRef } from "./grammar";

// Reverses serialize()'s escaping. `&` must decode last, otherwise a literal
// "&amp;lt;" in the source would wrongly turn into "<" instead of "&lt;".
const decodeText = (text: string) =>
  text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

function toMarkJSON(mark: MarkRef) {
  return mark.type === "link"
    ? { type: "link", attrs: mark.attrs }
    : { type: mark.type };
}

function sameMarks(
  a?: JSONContent["marks"],
  b?: JSONContent["marks"],
): boolean {
  const aMarks = a ?? [];
  const bMarks = b ?? [];
  if (aMarks.length !== bMarks.length) return false;
  return JSON.stringify(aMarks) === JSON.stringify(bMarks);
}

// Adjacent text nodes with the same marks can appear when a stripped tag's
// content lands between two plain-text segments; ProseMirror would merge
// them anyway, so we do it here to keep parse() output predictable.
function mergeAdjacentText(nodes: JSONContent[]): JSONContent[] {
  const merged: JSONContent[] = [];

  for (const node of nodes) {
    const previous = merged[merged.length - 1];
    if (
      node.type === "text" &&
      previous?.type === "text" &&
      sameMarks(previous.marks, node.marks)
    ) {
      previous.text = (previous.text ?? "") + (node.text ?? "");
      continue;
    }
    merged.push(node);
  }

  return merged;
}

function findMatchingClose(
  source: string,
  from: number,
  tagName: string,
): number {
  const openTag = `<${tagName}>`;
  const closeTag = `</${tagName}>`;
  let depth = 1;
  let pos = from;

  while (pos < source.length) {
    const nextClose = source.indexOf(closeTag, pos);
    if (nextClose === -1) return -1;

    const nextOpen = source.indexOf(openTag, pos);
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth += 1;
      pos = nextOpen + openTag.length;
      continue;
    }

    depth -= 1;
    if (depth === 0) return nextClose;
    pos = nextClose + closeTag.length;
  }

  return -1;
}

function parseInline(source: string, marks: MarkRef[]): JSONContent[] {
  const result: JSONContent[] = [];
  let textBuffer = "";
  let i = 0;

  const flushText = () => {
    if (textBuffer.length === 0) return;
    const decoded = decodeText(textBuffer);
    result.push(
      marks.length > 0
        ? { type: "text", text: decoded, marks: marks.map(toMarkJSON) }
        : { type: "text", text: decoded },
    );
    textBuffer = "";
  };

  while (i < source.length) {
    const char = source[i];

    if (char === "{" && source[i + 1] === "{") {
      const close = source.indexOf("}}", i + 2);
      const name = close !== -1 ? source.slice(i + 2, close).trim() : null;

      if (name !== null && NAME_RE.test(name)) {
        flushText();
        result.push({ type: "placeholderChip", attrs: { name } });
        i = close + 2;
        continue;
      }

      textBuffer += char;
      i += 1;
      continue;
    }

    if (char === "<") {
      const breakMatch = /^<br\s*\/?>/.exec(source.slice(i));
      if (breakMatch) {
        flushText();
        result.push({ type: "hardBreak" });
        i += breakMatch[0].length;
        continue;
      }

      const openMatch = /^<([^<>/\s]+)>/.exec(source.slice(i));
      if (openMatch) {
        const tagName = openMatch[1];
        const bodyStart = i + openMatch[0].length;
        const closeIndex = findMatchingClose(source, bodyStart, tagName);

        if (closeIndex !== -1) {
          flushText();

          const mark = markForTag(tagName);
          const innerMarks = mark ? [...marks, mark] : marks;
          result.push(
            ...parseInline(source.slice(bodyStart, closeIndex), innerMarks),
          );

          i = closeIndex + `</${tagName}>`.length;
          continue;
        }
      }

      textBuffer += char;
      i += 1;
      continue;
    }

    textBuffer += char;
    i += 1;
  }

  flushText();
  return mergeAdjacentText(result);
}

export function parse(source: string): JSONContent {
  const content = parseInline(source, []);

  return {
    type: "doc",
    content: [
      content.length > 0
        ? { type: "paragraph", content }
        : { type: "paragraph" },
    ],
  };
}
