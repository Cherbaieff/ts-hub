// Shared grammar for the plain-string <-> editor-content format.
//
// Allowed tokens: {{name}}, <b>…</b>, <i>…</i>, <u>…</u>, <br/>, and a named
// link tag <linkName>…</linkName> where linkName is any camelCase identifier.
// Everything else (unknown tags, attributes, unmatched tags) is stripped —
// its text content is kept, the markup around it is not.
//
// A link's name is the only thing the string stores (no URL). We reuse the
// Tiptap `link` mark's existing `href` attribute as the place that name
// lives in editor JSON, so no schema/toolbar changes were needed for this.

export const NAME_RE = /^[a-z][a-zA-Z0-9]*$/;

export type MarkRef =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "underline" }
  | { type: "link"; attrs: { href: string } };

export const FIXED_MARK_TAGS: Record<string, "bold" | "italic" | "underline"> = {
  b: "bold",
  i: "italic",
  u: "underline",
};

export const MARK_TAG_BY_TYPE: Record<"bold" | "italic" | "underline", string> = {
  bold: "b",
  italic: "i",
  underline: "u",
};

// Canonical nesting order, so the same mark set always serializes the same way.
export const MARK_ORDER: Array<"bold" | "italic" | "underline" | "link"> = [
  "bold",
  "italic",
  "underline",
  "link",
];

export function markForTag(tagName: string): MarkRef | null {
  const fixed = FIXED_MARK_TAGS[tagName];
  if (fixed) return { type: fixed };

  if (NAME_RE.test(tagName)) {
    return { type: "link", attrs: { href: tagName } };
  }

  return null;
}
