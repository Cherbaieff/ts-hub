type ImportedTranslation = {
  path: string[];
  text: string;
};

type ExistingKey = {
  id: number;
  pathKey: string;
};

type MatchedTranslation = {
  translationKeyId: number;
  text: string;
};

type MatchResult = {
  matchedTranslations: MatchedTranslation[];
  unknownKeys: string[][];
};

export function matchTranslationKeys(
  importedTranslations: ImportedTranslation[],
  existingKeys: ExistingKey[],
): MatchResult {
  const existingKeysByPath = new Map(
    existingKeys.map((key) => [key.pathKey, key.id]),
  );

  const matchedTranslations: MatchedTranslation[] = [];
  const unknownKeys: string[][] = [];

  for (const translation of importedTranslations) {
    const pathKey = JSON.stringify(translation.path);
    const translationKeyId = existingKeysByPath.get(pathKey);

    if (translationKeyId === undefined) {
      unknownKeys.push(translation.path);
      continue;
    }

    matchedTranslations.push({
      translationKeyId,
      text: translation.text,
    });
  }

  return {
    matchedTranslations,
    unknownKeys,
  };
}
