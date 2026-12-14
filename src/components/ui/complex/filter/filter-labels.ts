import { translations, type Locale } from "@/lib/i18n/translations";

const compare = { ja: "比較", en: "Compare", "zh-TW": "比較", ko: "비교" };
const difficulty = { ja: "難易度", en: "Difficulty", "zh-TW": "難度", ko: "난이도" };

export function getFilterLabels(locale: Locale) {
  return {
    version: translations["aaa.filter.version"][locale],
    level: translations["aaa.filter.level"][locale],
    compare: compare[locale],
    difficulty: difficulty[locale],
  };
}
