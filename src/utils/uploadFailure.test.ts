import { makeImage } from '~/test/upload';

import { validateImage } from './uploadFailure';

const MB = 1024 * 1024;

describe('validateImage', () => {
  it.each([
    ['photo.png', 'image/png', 10 * MB, null],
    ['photo.png', 'image/png', 12 * MB, 'tooLarge'],
    ['photo.png', 'image/png', 0, 'verify'],
    ['logo.svg', 'image/svg+xml', 100, 'typeNotAllowed'],
    ['notes.pdf', 'application/pdf', 100, 'typeNotAllowed'],
    ['IMG_1.HEIC', '', 100, 'heic'],
    ['photo', 'image/heif', 100, 'heic'],
  ])('%s (%s, %i bytes) → %s', (name, type, size, reason) => {
    expect(validateImage(makeImage(name, type, size))).toBe(reason);
  });
});
