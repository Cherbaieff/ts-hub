import { normalizeKey, normalizePathKey } from './normalize-key';

describe('normalizeKey', () => {
  it('ignores case', () => {
    expect(normalizeKey('Go to Day')).toBe(normalizeKey('Go to day'));
  });

  it('ignores non-alphanumeric characters', () => {
    expect(normalizeKey('Contact Us')).toBe(normalizeKey('contactUs'));
  });

  it('ignores punctuation', () => {
    expect(normalizeKey('Loading')).toBe(normalizeKey('Loading...'));
  });

  it('keeps unicode letters and digits', () => {
    expect(normalizeKey('Привет, мир! 123')).toBe('приветмир123');
  });

  it('distinguishes genuinely different keys', () => {
    expect(normalizeKey('save')).not.toBe(normalizeKey('cancel'));
  });
});

describe('normalizePathKey', () => {
  it('normalizes the path as a single joined string', () => {
    expect(normalizePathKey(['buttons', 'Save'])).toBe(
      normalizePathKey(['Buttons', 'save']),
    );
  });

  it('is insensitive to how segments are split', () => {
    expect(normalizePathKey(['go', 'to day'])).toBe(
      normalizePathKey(['go to', 'day']),
    );
  });
});
