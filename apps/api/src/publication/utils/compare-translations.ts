import { FlattenedTranslation } from 'src/translation-json/utils/flatten-translations-json';
import { PublicationStatus } from 'src/common/types/publication-status';

export enum ChangeType {
  ADDED = 'added',
  MODIFIED = 'modified',
  DELETED = 'deleted',
}

export interface TranslationChange {
  locale: string;
  path: string[];
  type: ChangeType;
  publishedValue?: string;
  draftValue?: string;
}

export interface ChangesSummary {
  added: number;
  modified: number;
  deleted: number;
}

export type LocaleEntriesMap = Map<string, FlattenedTranslation[]>;

export function emptyLocaleEntriesMap(): LocaleEntriesMap {
  return new Map();
}

function pathKey(path: string[]): string {
  return JSON.stringify(path);
}

export function compareLocaleEntries(
  draftEntries: FlattenedTranslation[],
  publishedEntries: FlattenedTranslation[],
): Array<Omit<TranslationChange, 'locale'>> {
  const draftMap = new Map(
    draftEntries.map((entry) => [pathKey(entry.path), entry]),
  );
  const publishedMap = new Map(
    publishedEntries.map((entry) => [pathKey(entry.path), entry]),
  );

  const changes: Array<Omit<TranslationChange, 'locale'>> = [];

  for (const [key, draft] of draftMap) {
    const published = publishedMap.get(key);

    if (published === undefined) {
      changes.push({
        path: draft.path,
        type: ChangeType.ADDED,
        draftValue: draft.text,
      });
    } else if (published.text !== draft.text) {
      changes.push({
        path: draft.path,
        type: ChangeType.MODIFIED,
        publishedValue: published.text,
        draftValue: draft.text,
      });
    }
  }

  for (const [key, published] of publishedMap) {
    if (!draftMap.has(key)) {
      changes.push({
        path: published.path,
        type: ChangeType.DELETED,
        publishedValue: published.text,
      });
    }
  }

  return changes;
}

export function compareTranslationState(
  draftByLocale: LocaleEntriesMap,
  publishedByLocale: LocaleEntriesMap,
): TranslationChange[] {
  const locales = new Set([
    ...draftByLocale.keys(),
    ...publishedByLocale.keys(),
  ]);

  const changes: TranslationChange[] = [];

  for (const locale of locales) {
    const localeChanges = compareLocaleEntries(
      draftByLocale.get(locale) ?? [],
      publishedByLocale.get(locale) ?? [],
    );

    for (const change of localeChanges) {
      changes.push({ locale, ...change });
    }
  }

  return changes;
}

export function summarizeChanges(changes: TranslationChange[]): ChangesSummary {
  const summary: ChangesSummary = { added: 0, modified: 0, deleted: 0 };

  for (const change of changes) {
    if (change.type === ChangeType.ADDED) {
      summary.added++;
    } else if (change.type === ChangeType.MODIFIED) {
      summary.modified++;
    } else {
      summary.deleted++;
    }
  }

  return summary;
}

export function derivePublicationStatus(
  hasBeenPublished: boolean,
  changes: TranslationChange[],
): PublicationStatus {
  if (!hasBeenPublished) {
    return PublicationStatus.DRAFT;
  }

  return changes.length === 0
    ? PublicationStatus.PUBLISHED
    : PublicationStatus.UNPUBLISHED_CHANGES;
}
