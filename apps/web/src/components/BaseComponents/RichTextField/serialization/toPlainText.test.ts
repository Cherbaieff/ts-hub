import { describe, expect, it } from "vitest";
import { toPlainText } from "./toPlainText";

describe("toPlainText", () => {
  it("returns plain text unchanged", () => {
    expect(toPlainText("Hello world")).toBe("Hello world");
  });

  it("strips formatting marks but keeps their text", () => {
    expect(toPlainText("<b>bold</b> <i>italic</i> <u>underline</u>")).toBe(
      "bold italic underline",
    );
  });

  it("keeps placeholders in {{name}} form", () => {
    expect(toPlainText("Hello {{name}}, you have {{count}} items")).toBe(
      "Hello {{name}}, you have {{count}} items",
    );
  });

  it("converts hard breaks to newlines", () => {
    expect(toPlainText("Line one<br/>Line two")).toBe("Line one\nLine two");
  });
});
