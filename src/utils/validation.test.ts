import { isValidEmail, isValidPassword } from './validation';

describe('isValidEmail', () => {
  it.each(['user@example.com', 'first.last+tag@sub.domain.vn', 'a@b.c'])('accepts %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each([
    '',
    'user',
    'user@',
    '@example.com',
    'user@example',
    'us er@example.com',
    'user@.com',
    'user@example.',
    'a@b@example.com',
  ])('rejects "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe('isValidPassword', () => {
  it('accepts a password with upper, lower, digit and special character', () => {
    expect(isValidPassword('Str0ng!pw')).toBe(true);
  });

  it.each([
    ['too short', 'S0!a'],
    ['no uppercase', 'str0ng!pw'],
    ['no lowercase', 'STR0NG!PW'],
    ['no digit', 'Strong!pw'],
    ['no special character', 'Str0ngpw1'],
  ])('rejects a password with %s', (_reason, password) => {
    expect(isValidPassword(password)).toBe(false);
  });
});
