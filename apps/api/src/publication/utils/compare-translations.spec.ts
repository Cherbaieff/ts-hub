import {
  ChangeType,
  LocaleEntriesMap,
  compareTranslationState,
  derivePublicationStatus,
  summarizeChanges,
} from './compare-translations';
import { PublicationStatus } from 'src/common/types/publication-status';

describe('compareTranslationState', () => {
  it('returns no changes when draft and published are both empty', () => {
    const draft: LocaleEntriesMap = new Map();
    const published: LocaleEntriesMap = new Map();

    expect(compareTranslationState(draft, published)).toEqual([]);
  });

  it('returns no changes when draft matches published exactly', () => {
    const draft: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save' }]],
    ]);
    const published: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save' }]],
    ]);

    expect(compareTranslationState(draft, published)).toEqual([]);
  });

  it('reports an added entry when a path exists only in draft', () => {
    const draft: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'delete'], text: 'Delete' }]],
    ]);
    const published: LocaleEntriesMap = new Map([['en-US', []]]);

    expect(compareTranslationState(draft, published)).toEqual([
      {
        locale: 'en-US',
        path: ['button', 'delete'],
        type: ChangeType.ADDED,
        draftValue: 'Delete',
      },
    ]);
  });

  it('reports a modified entry when the text differs for the same path', () => {
    const draft: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save changes' }]],
    ]);
    const published: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save' }]],
    ]);

    expect(compareTranslationState(draft, published)).toEqual([
      {
        locale: 'en-US',
        path: ['button', 'save'],
        type: ChangeType.MODIFIED,
        publishedValue: 'Save',
        draftValue: 'Save changes',
      },
    ]);
  });

  it('reports a deleted entry when a path exists only in published', () => {
    const draft: LocaleEntriesMap = new Map([['en-US', []]]);
    const published: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'cancel'], text: 'Cancel' }]],
    ]);

    expect(compareTranslationState(draft, published)).toEqual([
      {
        locale: 'en-US',
        path: ['button', 'cancel'],
        type: ChangeType.DELETED,
        publishedValue: 'Cancel',
      },
    ]);
  });

  it('reports every entry of a newly added locale as added', () => {
    const draft: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save' }]],
      ['es-US', [{ path: ['button', 'save'], text: 'Guardar' }]],
    ]);
    const published: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save' }]],
    ]);

    expect(compareTranslationState(draft, published)).toEqual([
      {
        locale: 'es-US',
        path: ['button', 'save'],
        type: ChangeType.ADDED,
        draftValue: 'Guardar',
      },
    ]);
  });

  it('reports every entry of a removed locale as deleted', () => {
    const draft: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save' }]],
    ]);
    const published: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['button', 'save'], text: 'Save' }]],
      ['es-US', [{ path: ['button', 'save'], text: 'Guardar' }]],
    ]);

    expect(compareTranslationState(draft, published)).toEqual([
      {
        locale: 'es-US',
        path: ['button', 'save'],
        type: ChangeType.DELETED,
        publishedValue: 'Guardar',
      },
    ]);
  });

  it('treats an empty string value as a real, comparable value', () => {
    const draft: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['placeholder'], text: '' }]],
    ]);
    const published: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['placeholder'], text: '' }]],
    ]);

    expect(compareTranslationState(draft, published)).toEqual([]);

    const changedPublished: LocaleEntriesMap = new Map([
      ['en-US', [{ path: ['placeholder'], text: 'Type here' }]],
    ]);

    expect(compareTranslationState(draft, changedPublished)).toEqual([
      {
        locale: 'en-US',
        path: ['placeholder'],
        type: ChangeType.MODIFIED,
        publishedValue: 'Type here',
        draftValue: '',
      },
    ]);
  });

  it('distinguishes nested paths from a single segment containing dots', () => {
    const draft: LocaleEntriesMap = new Map([
      [
        'en-US',
        [
          { path: ['button', 'save'], text: 'Nested save' },
          { path: ['button.save'], text: 'Dotted save' },
        ],
      ],
    ]);
    const published: LocaleEntriesMap = new Map([
      [
        'en-US',
        [
          { path: ['button', 'save'], text: 'Old nested save' },
          { path: ['button.save'], text: 'Dotted save' },
        ],
      ],
    ]);

    expect(compareTranslationState(draft, published)).toEqual([
      {
        locale: 'en-US',
        path: ['button', 'save'],
        type: ChangeType.MODIFIED,
        publishedValue: 'Old nested save',
        draftValue: 'Nested save',
      },
    ]);
  });
});

describe('summarizeChanges', () => {
  it('counts changes by type', () => {
    const changes = [
      {
        locale: 'en-US',
        path: ['a'],
        type: ChangeType.ADDED,
        draftValue: 'A',
      },
      {
        locale: 'en-US',
        path: ['b'],
        type: ChangeType.MODIFIED,
        publishedValue: 'B',
        draftValue: 'B2',
      },
      {
        locale: 'en-US',
        path: ['c'],
        type: ChangeType.DELETED,
        publishedValue: 'C',
      },
      {
        locale: 'en-US',
        path: ['d'],
        type: ChangeType.ADDED,
        draftValue: 'D',
      },
    ];

    expect(summarizeChanges(changes)).toEqual({
      added: 2,
      modified: 1,
      deleted: 1,
    });
  });

  it('returns zeroes when there are no changes', () => {
    expect(summarizeChanges([])).toEqual({
      added: 0,
      modified: 0,
      deleted: 0,
    });
  });
});

describe('derivePublicationStatus', () => {
  it('returns DRAFT when the file has never been published, regardless of changes', () => {
    expect(derivePublicationStatus(false, [])).toBe(PublicationStatus.DRAFT);
  });

  it('returns PUBLISHED when published and there are no changes', () => {
    expect(derivePublicationStatus(true, [])).toBe(PublicationStatus.PUBLISHED);
  });

  it('returns UNPUBLISHED_CHANGES when published but changes exist', () => {
    expect(
      derivePublicationStatus(true, [
        {
          locale: 'en-US',
          path: ['a'],
          type: ChangeType.ADDED,
          draftValue: 'A',
        },
      ]),
    ).toBe(PublicationStatus.UNPUBLISHED_CHANGES);
  });
});
