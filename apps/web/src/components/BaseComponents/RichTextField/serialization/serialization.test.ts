import { describe, expect, it } from "vitest";
import type { JSONContent } from "@tiptap/core";
import { serialize } from "./serialize";
import { parse } from "./parse";

const doc = (content: JSONContent[]): JSONContent => ({
  type: "doc",
  content: [{ type: "paragraph", content }],
});

const text = (value: string, marks?: JSONContent["marks"]): JSONContent =>
  marks ? { type: "text", text: value, marks } : { type: "text", text: value };

describe("serialize", () => {
  it("serializes plain text", () => {
    expect(serialize(doc([text("Hello world")]))).toBe("Hello world");
  });

  it("serializes bold, italic and underline", () => {
    expect(
      serialize(
        doc([
          text("bold", [{ type: "bold" }]),
          text(" "),
          text("italic", [{ type: "italic" }]),
          text(" "),
          text("underline", [{ type: "underline" }]),
        ]),
      ),
    ).toBe("<b>bold</b> <i>italic</i> <u>underline</u>");
  });

  it("nests multiple marks in canonical order regardless of input order", () => {
    const a = serialize(
      doc([text("x", [{ type: "italic" }, { type: "bold" }])]),
    );
    const b = serialize(
      doc([text("x", [{ type: "bold" }, { type: "italic" }])]),
    );
    expect(a).toBe("<b><i>x</i></b>");
    expect(b).toBe("<b><i>x</i></b>");
  });

  it("serializes a placeholder chip", () => {
    expect(
      serialize(doc([{ type: "placeholderChip", attrs: { name: "childName" } }])),
    ).toBe("{{childName}}");
  });

  it("serializes a hard break", () => {
    expect(serialize(doc([text("a"), { type: "hardBreak" }, text("b")]))).toBe(
      "a<br/>b",
    );
  });

  it("serializes a named link mark using the href attribute as the name", () => {
    expect(
      serialize(
        doc([
          text("View all", [
            { type: "link", attrs: { href: "eligibleChildrenLink" } },
          ]),
        ]),
      ),
    ).toBe("<eligibleChildrenLink>View all</eligibleChildrenLink>");
  });

  it("drops a link mark whose name is not a valid identifier", () => {
    expect(
      serialize(
        doc([text("x", [{ type: "link", attrs: { href: "https://a.com" } }])]),
      ),
    ).toBe("x");
  });

  it("drops unsupported marks (e.g. strike) but keeps the text", () => {
    expect(serialize(doc([text("x", [{ type: "strike" }])]))).toBe("x");
  });

  it("flattens unsupported block nodes but keeps their inline content", () => {
    const withHeading: JSONContent = {
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [text("Title")] },
        { type: "paragraph", content: [text("Body")] },
      ],
    };
    expect(serialize(withHeading)).toBe("Title<br/>Body");
  });

  it("escapes angle brackets and ampersands in plain text", () => {
    expect(serialize(doc([text("5 < 10 & a > b")]))).toBe(
      "5 &lt; 10 &amp; a &gt; b",
    );
  });
});

describe("parse", () => {
  it("parses plain text", () => {
    expect(parse("Hello world")).toEqual(doc([text("Hello world")]));
  });

  it("parses bold/italic/underline", () => {
    expect(parse("<b>bold</b>")).toEqual(
      doc([text("bold", [{ type: "bold" }])]),
    );
    expect(parse("<i>italic</i>")).toEqual(
      doc([text("italic", [{ type: "italic" }])]),
    );
    expect(parse("<u>underline</u>")).toEqual(
      doc([text("underline", [{ type: "underline" }])]),
    );
  });

  it("parses nested tags and accumulates marks", () => {
    expect(parse("<b><i>x</i></b>")).toEqual(
      doc([text("x", [{ type: "bold" }, { type: "italic" }])]),
    );
  });

  it("parses a placeholder", () => {
    expect(parse("{{childName}}")).toEqual(
      doc([{ type: "placeholderChip", attrs: { name: "childName" } }]),
    );
  });

  it("parses a hard break", () => {
    expect(parse("a<br/>b")).toEqual(
      doc([text("a"), { type: "hardBreak" }, text("b")]),
    );
  });

  it("parses a named link tag into a link mark", () => {
    expect(parse("<eligibleChildrenLink>View all</eligibleChildrenLink>")).toEqual(
      doc([
        text("View all", [
          { type: "link", attrs: { href: "eligibleChildrenLink" } },
        ]),
      ]),
    );
  });

  it("treats any lowercase-start identifier as a link name, even html-ish ones", () => {
    // There's no fixed allowlist of link names — the grammar only requires
    // camelCase, so a name like "div" is a legitimate (if confusing) link.
    expect(parse("<div>hello</div>")).toEqual(
      doc([text("hello", [{ type: "link", attrs: { href: "div" } }])]),
    );
  });

  it("strips genuinely malformed tags (wrong case, leading digit) but keeps their content", () => {
    expect(parse("a <Script>b</Script> c")).toEqual(doc([text("a b c")]));
    expect(parse("x <1bad>y</1bad> z")).toEqual(doc([text("x y z")]));
  });

  it("keeps an invalid placeholder as literal text", () => {
    expect(parse("{{123bad}}")).toEqual(doc([text("{{123bad}}")]));
  });

  it("keeps an unterminated tag as literal text", () => {
    expect(parse("<b>oops")).toEqual(doc([text("<b>oops")]));
  });

  it("handles same-name nested tags by depth", () => {
    expect(parse("<b>a<b>b</b>c</b>")).toEqual(
      doc([
        text("a", [{ type: "bold" }]),
        text("b", [{ type: "bold" }, { type: "bold" }]),
        text("c", [{ type: "bold" }]),
      ]),
    );
  });

  it("returns an empty paragraph for an empty string", () => {
    expect(parse("")).toEqual({
      type: "doc",
      content: [{ type: "paragraph" }],
    });
  });
});

describe("round-trip", () => {
  const canonicalStrings = [
    "",
    "Hello world",
    "<b>bold</b> and <i>italic</i> and <u>underline</u>",
    "<b><i>bold italic</i></b>",
    "line one<br/>line two",
    "{{childName}} has reached {{completedCount}} completed resources. " +
      "<eligibleChildrenLink>View all completed resources</eligibleChildrenLink>",
    "5 &lt; 10 &amp; a &gt; b",
  ];

  it.each(canonicalStrings)("parse(serialize(parse(%j))) is stable", (input) => {
    const once = serialize(parse(input));
    const twice = serialize(parse(once));
    expect(twice).toBe(once);
  });

  it("round-trips a complex document (JSON -> string -> JSON -> string)", () => {
    const original = doc([
      text("Hi "),
      { type: "placeholderChip", attrs: { name: "childName" } },
      text(", you have "),
      text("5", [{ type: "bold" }]),
      text(" "),
      text("completed", [
        { type: "bold" },
        { type: "link", attrs: { href: "statusLink" } },
      ]),
      { type: "hardBreak" },
      text("resources."),
    ]);

    const s1 = serialize(original);
    const s2 = serialize(parse(s1));
    expect(s2).toBe(s1);
  });

  it("strips malformed tags without breaking surrounding valid tokens", () => {
    const input =
      "<b>bold</b> <Legacy>legacy</Legacy> {{name}} <eligibleChildrenLink>link</eligibleChildrenLink>";
    const parsed = parse(input);
    const reserialized = serialize(parsed);
    expect(reserialized).toBe(
      "<b>bold</b> legacy {{name}} <eligibleChildrenLink>link</eligibleChildrenLink>",
    );
    expect(serialize(parse(reserialized))).toBe(reserialized);
  });
});
