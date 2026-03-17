export async function loadTranslation(language: string): Promise<Record<string, string>> {
  const response = await fetch(`/i18n/translation-${language}.json`);
  if (!response.ok) {
    throw new Error(`Failed to load translation-${language}.json`);
  }

  return (await response.json()) as Record<string, string>;
}
