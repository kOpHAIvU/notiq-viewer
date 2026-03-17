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
  userNotFound: 101,
  googleOnlyAccount: 102,
  emailPasswordOnlyAccount: 103,
  invalidPassword: 104,
  usedEmail: 105,
} as const;
