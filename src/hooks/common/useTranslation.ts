import { useCallback } from "react";
import { useLocale } from "@/contexts/locale/LocaleContext";
import { translations, type TranslationKey } from "@/lib/i18n/translations";

export function useTranslation() {
  const { locale, setLocale } = useLocale();

  // locale が変わらない限り同一参照にし、依存に入れた memo・effect が毎回走らないようにする
  const t = useCallback(
    (key: TranslationKey): string => translations[key][locale],
    [locale],
  );

  const tFormat = useCallback(
    (key: TranslationKey, params: Record<string, string | number>): string => {
      let str: string = translations[key][locale];
      for (const [k, v] of Object.entries(params)) {
        str = str.replace(`{${k}}`, String(v));
      }
      return str;
    },
    [locale],
  );

  return { t, tFormat, locale, setLocale };
}
