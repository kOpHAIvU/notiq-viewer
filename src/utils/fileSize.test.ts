import { formatFileSize } from './fileSize';

const MB = 1024 * 1024;

describe('formatFileSize', () => {
  it('uses the language of the user', () => {
    expect(formatFileSize(2.4 * MB, 'en')).toBe('2.4 MB');
    expect(formatFileSize(2.4 * MB, 'vi')).toBe('2,4 MB');
    expect(formatFileSize(300 * 1024, 'en')).toBe('300 kB');
  });

  it('never shows a file over the limit as the limit', () => {
    expect(formatFileSize(10 * MB, 'en')).toBe('10 MB');
    expect(formatFileSize(10 * MB + 1, 'en')).toBe('10.1 MB');
  });
});
