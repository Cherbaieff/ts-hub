import { PrismaService } from 'src/prisma/prisma.service';
import { flattenTranslationJson } from 'src/translation-json/utils/flatten-translations-json';
import {
  emptyLocaleEntriesMap,
  LocaleEntriesMap,
} from './compare-translations';

export async function fetchDraftEntriesByLocale(
  prismaService: PrismaService,
  translationFileId: number,
): Promise<LocaleEntriesMap> {
  const keys = await prismaService.translationKey.findMany({
    where: { translationFileId, deletedAt: null },
    select: {
      path: true,
      translationValues: {
        select: { text: true, locale: { select: { code: true } } },
      },
    },
  });

  const map: LocaleEntriesMap = new Map();

  for (const key of keys) {
    for (const value of key.translationValues) {
      const entries = map.get(value.locale.code) ?? [];
      entries.push({ path: key.path, text: value.text });
      map.set(value.locale.code, entries);
    }
  }

  return map;
}

export async function fetchPublishedEntriesByLocale(
  prismaService: PrismaService,
  translationFileId: number,
): Promise<LocaleEntriesMap> {
  const snapshots = await prismaService.publishedTranslation.findMany({
    where: { translationFileId },
    select: { content: true, locale: { select: { code: true } } },
  });

  const map: LocaleEntriesMap = new Map();

  for (const snapshot of snapshots) {
    map.set(
      snapshot.locale.code,
      flattenTranslationJson(snapshot.content as Record<string, unknown>),
    );
  }

  return map;
}

export async function fetchDraftEntriesByFile(
  prismaService: PrismaService,
  translationFileIds: number[],
): Promise<Map<number, LocaleEntriesMap>> {
  const result = new Map<number, LocaleEntriesMap>();

  if (translationFileIds.length === 0) {
    return result;
  }

  const keys = await prismaService.translationKey.findMany({
    where: { translationFileId: { in: translationFileIds }, deletedAt: null },
    select: {
      translationFileId: true,
      path: true,
      translationValues: {
        select: { text: true, locale: { select: { code: true } } },
      },
    },
  });

  for (const key of keys) {
    const fileMap: LocaleEntriesMap =
      result.get(key.translationFileId) ?? emptyLocaleEntriesMap();

    for (const value of key.translationValues) {
      const entries = fileMap.get(value.locale.code) ?? [];
      entries.push({ path: key.path, text: value.text });
      fileMap.set(value.locale.code, entries);
    }

    result.set(key.translationFileId, fileMap);
  }

  return result;
}

export async function fetchPublishedEntriesByFile(
  prismaService: PrismaService,
  translationFileIds: number[],
): Promise<Map<number, LocaleEntriesMap>> {
  const result = new Map<number, LocaleEntriesMap>();

  if (translationFileIds.length === 0) {
    return result;
  }

  const snapshots = await prismaService.publishedTranslation.findMany({
    where: { translationFileId: { in: translationFileIds } },
    select: {
      translationFileId: true,
      content: true,
      locale: { select: { code: true } },
    },
  });

  for (const snapshot of snapshots) {
    const fileMap: LocaleEntriesMap =
      result.get(snapshot.translationFileId) ?? emptyLocaleEntriesMap();
    fileMap.set(
      snapshot.locale.code,
      flattenTranslationJson(snapshot.content as Record<string, unknown>),
    );
    result.set(snapshot.translationFileId, fileMap);
  }

  return result;
}
