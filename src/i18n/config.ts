import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Each language is a folder of locales/, each file in it a part of the app.
// To add a language: copy a folder, translate it, that's all.
const files = import.meta.glob<Record<string, unknown>>('./locales/*/*.json', { eager: true, import: 'default' });

const resources: Record<string, Record<string, Record<string, unknown>>> = {};
for (const [path, content] of Object.entries(files)) {
  const [, language, namespace] = path.match(/locales\/([^/]+)\/([^/]+)\.json$/)!;
  (resources[language!] ??= {})[namespace!] = content;
}

const STORAGE_KEY = 'language';
const DEFAULT_LANGUAGE = 'fr';
const isKnown = (code: string | null | undefined): code is string => Boolean(code && code in resources);

const firstKnown = [localStorage.getItem(STORAGE_KEY), ...navigator.languages.map((language) => language.slice(0, 2))].find(isKnown);

i18n.use(initReactI18next).init({
  resources,
  lng: firstKnown ?? DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: 'common',
  interpolation: { escapeValue: false },
});

// "{{day, lowercase}}" in a text: a name in the middle of a sentence.
i18n.services.formatter?.add('lowercase', (value: string) => value.toLowerCase());

const markDocument = (language: string) => {
  document.documentElement.lang = language;
};
markDocument(i18n.language);
i18n.on('languageChanged', markDocument);

/** Takes "fr" or "fr-FR". A language the app isn't translated in is ignored. */
export function setLanguage(code: string) {
  const language = code.slice(0, 2).toLowerCase();
  if (!isKnown(language) || language === i18n.language) return;
  localStorage.setItem(STORAGE_KEY, language);
  i18n.changeLanguage(language);
}

export const isTranslated = (code: string) => isKnown(code.slice(0, 2).toLowerCase());

export default i18n;
