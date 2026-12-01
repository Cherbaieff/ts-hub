import { BadRequestException } from '@nestjs/common';

export type FlattenedTranslation = {
  path: string[];
  text: string;
};

type JsonRecord = Record<string, unknown>;

const isNestedObject = (value: unknown): value is JsonRecord =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function traverseTranslations(
  data: JsonRecord,
  currentPath: string[],
  result: FlattenedTranslation[],
): void {
  for (const [key, value] of Object.entries(data)) {
    const path = [...currentPath, key];

    if (typeof value === 'string') {
      result.push({ path, text: value });
      continue;
    }

    if (isNestedObject(value)) {
      traverseTranslations(value, path, result);
      continue;
    }

    throw new BadRequestException(
      `Invalid translation value at "${JSON.stringify(path)}". Expected a string or nested object.`,
    );
  }
}

export function flattenTranslationJson(
  translations: JsonRecord,
): FlattenedTranslation[] {
  const result: FlattenedTranslation[] = [];

  traverseTranslations(translations, [], result);

  return result;
}
