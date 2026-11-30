const NON_ALPHANUMERIC = /[^\p{L}\p{N}]/gu;

export function normalizeKey(key: string): string {
  return key.toLowerCase().replace(NON_ALPHANUMERIC, '');
}

export function normalizePathKey(path: string[]): string {
  return normalizeKey(path.join(''));
}
