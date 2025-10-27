import { useApp } from '@/contexts/AppContext';
import { translations, LanguageCode } from '@/constants/translations';

type TranslationFunction = ((key: string) => string) & typeof translations.en;

export function useTranslation() {
  const { language } = useApp();

  const lang = (language as LanguageCode) || 'en';
  const translationObj = translations[lang] || translations.en;

  const tFunction = (key: string): string => {
    const keys = key.split('.');
    let value: any = translationObj;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return key;
      }
    }

    return typeof value === 'string' ? value : key;
  };

  const t = Object.assign(tFunction, translationObj) as TranslationFunction;

  return { t, language: lang };
}
