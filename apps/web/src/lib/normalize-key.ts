const NON_ALPHANUMERIC = /[^\p{L}\p{N}]/gu;

export function normalizeKey(key: string): string {
  return key.toLowerCase().replace(NON_ALPHANUMERIC, "");
}
