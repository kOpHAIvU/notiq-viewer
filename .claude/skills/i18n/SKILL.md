---
name: i18n
description: i18next workflow for notiq-viewer (English + Vietnamese). Use when adding or changing any user-visible text, translation JSON keys, pluralization, or the language switcher.
---

# i18n

Languages: `en` (default and fallback) and `vi`, defined in `src/constants/language.ts` (`LANGUAGES`,
`LANGUAGE_TEXT`). Adapted from the DI-PDF-Remaster `i18n` skill.

## Files that must stay in sync

| File | Role |
|------|------|
| `public/i18n/translation-en.json` | English strings |
| `public/i18n/translation-vi.json` | Vietnamese strings, **same keys** |
| `src/constants/language.ts` | Supported languages and their names in the switcher |
| `src/localization/index.ts` | `initI18n()` (run by `AppProviders` before any page renders) and `changeLanguage()` |
| `src/localization/loadTranslation.ts` | Fetches `/i18n/translation-<lang>.json` |
| `src/utils/getLanguage.ts` | Picks the language: stored choice (localStorage) → browser → English |
| `src/components/LanguageSelect` | The header switcher |
| `src/hooks/useTranslation.ts` | App hook, single `translation` namespace |

Never add a key to only one JSON file. Never hardcode user-visible English (or Vietnamese) in components,
toasts, popups, `aria-label`s, `alt` or `placeholder`s.

## Usage

Use the app hook (only `Trans` and the `i18n` instance come from `react-i18next` directly):

```tsx
import { useTranslation } from '~/hooks/useTranslation';

const { t } = useTranslation();
<span>{t('home.signOut')}</span>
t('home.welcome', { name: user.fullName })
```

For a string with markup, use `<Trans i18nKey="signUp.serviceAndPolicy" components={{ b: <span className="…" /> }} />`.

Components that call `t()` are client components (`'use client'`). Translations load in the browser before pages
render, so a server component in `src/app/` can't translate; keep route files as thin wrappers around a view.

Keys are dotted paths in one `translation` namespace. Top-level groups today: `app`, `common`, `header`,
`guestDashboard`, `home`, `placeholder`, `validation`, `googleSignIn`, `signIn`, `signUp`, `notFound`,
`accessibility`. Add new keys under the closest group; reuse `common.*` for generic words. Don't add flat keys that
are whole English sentences.

## Plurals and interpolation

Use `_one` / `_other` suffixes and pass `count`. Vietnamese has a single plural form, so i18next only reads `_other`
for `vi`; still add both keys to both files so the files keep the same keys. Interpolate values (`{{name}}`) instead of
concatenating strings.

## Switching language

Call `changeLanguage(lang)` from `~/localization`. It loads that bundle if needed, stores the choice in localStorage,
switches in place (no reload) and updates `<html lang>`. URLs carry no language prefix. The active language and
English (the fallback) are loaded at start.

## Vietnamese copy

Write `vi` values as a Vietnamese speaker would, not a word-for-word translation of the English. For longer copy
(empty states, onboarding, emails), run the `humanizer-vi` skill on it.

## Backend messages

Error messages from notiq-backend are English strings. Do not show `error.message` to the user directly; map known
errors (the backend's `AuthErrorCode` codes, see `src/constants/authErrors.ts`) to translated keys.

## Checklist

1. Add the key to **both** JSON files, in the same position, with valid JSON (no trailing commas).
2. Use `t('group.key')` in the component.
3. Check both languages render: switch language in the header.
