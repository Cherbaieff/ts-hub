import { describe, expect, it } from "vitest";
import { normalizeKey } from "./normalize-key";

describe("normalizeKey", () => {
  it("ignores case", () => {
    expect(normalizeKey("Go to Day")).toBe(normalizeKey("Go to day"));
  });

  it("ignores non-alphanumeric characters", () => {
    expect(normalizeKey("Contact Us")).toBe(normalizeKey("contactUs"));
  });

  it("ignores punctuation", () => {
    expect(normalizeKey("Loading")).toBe(normalizeKey("Loading..."));
  });

  it("distinguishes genuinely different keys", () => {
    expect(normalizeKey("save")).not.toBe(normalizeKey("cancel"));
  });
});
