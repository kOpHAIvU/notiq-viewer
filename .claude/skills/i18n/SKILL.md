---
name: i18n
description: i18next workflow for notiq-viewer (English + Vietnamese). Use when adding or changing any user-visible text, translation JSON keys, pluralization, or the language switcher.
---

# i18n

Languages: `en` (default and fallback) and `vi`, defined in `src/constants/language.ts` (`LANGUAGES`,
`LANGUAGE_TEXT`, `PLURAL_CATEGORY`). Adapted from the DI-PDF-Remaster `i18n` skill.

## Files that must stay in sync

| File | Role |
|------|------|
| `public/i18n/translation-en.json` | English strings |
| `public/i18n/translation-vi.json` | Vietnamese strings, **same keys** |
| `src/constants/language.ts` | Supported languages and plural categories |
| `src/localization/index.ts` | Initializes i18next with the one language in use; patches plurals for `vi` |
| `src/localization/loadTranslation.ts` | Fetches `/i18n/translation-<lang>.json` |
| `src/utils/getLanguage.ts` | Picks the language: stored choice → URL prefix (`/vi/...`) → browser → English; `switchLanguage()` |
| `src/hooks/useTranslation.ts` | App hook, single `translation` namespace |

Never add a key to only one JSON file. Never hardcode user-visible English (or Vietnamese) in components,
toasts, popups, `aria-label`s, `alt` or `placeholder`s.

## Usage

Prefer the app hook in new code (older components still import `react-i18next` directly; both work):

```tsx
import { useTranslation } from '~/hooks/useTranslation';

const { t } = useTranslation();
<span>{t('dashboard.recentDocuments')}</span>
t('dashboard.totalDocuments', { count: totalDocs })
```

Keys are dotted paths in one `translation` namespace. Top-level groups today: `app`, `common`, `header`,
`guestDashboard`, `placeholder`, `validation`, `googleSignIn`, `signIn`, `signUp`, `dashboard`, `settings`,
`billing`, `pdfViewer`, `permissionBox`, `searchUser`, `adminItem`, `userItem`, `noPermission`, `docsEmpty`,
`accessibility`. Add new keys under the closest group; reuse `common.*` for generic words (Cancel, Save, …).

The files also hold older flat keys that are whole English sentences (`"Copy link"`, `"Uploaded successfully"`).
Don't add new ones; when you touch a component that uses one, move it to a grouped key in both files.

## Plurals and interpolation

Use `_one` / `_other` suffixes and pass `count`. Vietnamese has no plural form, but `localization/index.ts` maps
`vi` to `_one`/`_other` too, so always provide both keys in both files. Interpolate values (`{{name}}`) instead of
concatenating strings.

## Switching language

Call `switchLanguage(lang)` from `~/utils/getLanguage`. It stores the choice and reloads the page under the
language prefix (`/vi/...`; English has no prefix). Only the active language's bundle is loaded.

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
