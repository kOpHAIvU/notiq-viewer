export const AUTH_VIEW_ERROR_KEY = {
  default: 'default-account',
  googleAccount: 'gmail-account',
  emailPasswordAccount: 'email-password-account',
};

export const SIGN_IN_ALERT_TRANSLATION_KEY = {
  [AUTH_VIEW_ERROR_KEY.default]: 'signIn.defaultError',
  [AUTH_VIEW_ERROR_KEY.googleAccount]: 'signIn.gmailAccountError',
  [AUTH_VIEW_ERROR_KEY.emailPasswordAccount]: 'signIn.emailPasswordAccountError',
};

export const AUTH_ERROR_CODE = {
  USER_NOT_FOUND: 101,
  GOOGLE_ONLY_ACCOUNT: 102,
  EMAIL_PASSWORD_ONLY_ACCOUNT: 103,
  INVALID_PASSWORD: 104,
  USED_EMAIL: 105,
} as const;
