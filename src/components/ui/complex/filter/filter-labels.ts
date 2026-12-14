import { translations, type Locale } from "@/lib/i18n/translations";

export function getFilterLabels(locale: Locale) {
  return {
    version: translations["filter.version"][locale],
    level: translations["filter.level"][locale],
    compare: translations["filter.compare"][locale],
    difficulty: translations["filter.difficulty"][locale],
  };
}
