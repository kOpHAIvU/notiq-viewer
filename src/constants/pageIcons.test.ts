import { readFileSync } from 'node:fs';

import { PAGE_ICONS } from './pageIcons';

describe('PAGE_ICONS', () => {
  it.each(['en', 'vi'])('has a name for every icon in %s', (language) => {
    const { page } = JSON.parse(readFileSync(`public/i18n/translation-${language}.json`, 'utf8')) as {
      page: { icon: { names: Record<string, string> } };
    };

    expect(new Set(Object.keys(page.icon.names))).toEqual(new Set(PAGE_ICONS.map(({ iconName }) => iconName)));
  });
});
