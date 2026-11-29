export function countLeafStrings(value: unknown): number {
  if (typeof value === "string") return 1;

  if (value && typeof value === "object") {
    let count = 0;
    for (const child of Object.values(value as Record<string, unknown>)) {
      count += countLeafStrings(child);
    }
    return count;
  }

  return 0;
}

export function formatByteSize(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
