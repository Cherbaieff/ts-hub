const getPlainText = (serialized: string): string =>
  serialized
    .replace(/<[^>]+>/g, "")
    .replace(/\{\{|\}\}/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

export function pathSegmentFromEnglishText(serialized: string): string {
  const words = getPlainText(serialized)
    .trim()
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);

  if (words.length === 0) return "key";

  return words
    .map((word, index) =>
      index === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join("");
}
