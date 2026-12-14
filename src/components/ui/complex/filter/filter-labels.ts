import { translations, type Locale, type TranslationKey } from "@/lib/i18n/translations";

export const GRANULARITY_VALUES = ["day", "week", "month"] as const;

export function getGranularityOptions(t: (key: TranslationKey) => string) {
  return GRANULARITY_VALUES.map((value) => ({
    value,
    label: t(`filter.granularity.${value}`),
  }));
}

export function getFilterLabels(locale: Locale) {
  return {
    version: translations["filter.version"][locale],
    level: translations["filter.level"][locale],
    compare: translations["filter.compare"][locale],
    difficulty: translations["filter.difficulty"][locale],
  };
}
