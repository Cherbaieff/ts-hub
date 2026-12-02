export type TranslationEntry = {
  path: string[];
  translationValues: { text: string }[];
};

export interface JsonObject {
  [key: string]: string | JsonObject;
}

export function buildJsonExport(entries: TranslationEntry[]): JsonObject {
  return entries.reduce<JsonObject>(
    (result, entry) => {
      const text = entry.translationValues[0]?.text;

      if (text === undefined || entry.path.length === 0) {
        return result;
      }

      const lastIndex = entry.path.length - 1;

      entry.path.reduce<JsonObject>((current, segment, index) => {
        if (index === lastIndex) {
          if (Object.hasOwn(current, segment)) {
            throw new Error(
              `Conflicting translation path: ${entry.path.join(' / ')}`,
            );
          }

          current[segment] = text;
          return current;
        }

        const next = current[segment];

        if (next === undefined) {
          current[segment] = Object.create(null) as JsonObject;
        } else if (typeof next === 'string') {
          throw new Error(
            `Conflicting translation path: ${entry.path.join(' / ')}`,
          );
        }

        return current[segment] as JsonObject;
      }, result);

      return result;
    },
    Object.create(null) as JsonObject,
  );
}
