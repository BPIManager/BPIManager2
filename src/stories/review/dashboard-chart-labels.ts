import { translations, type Locale } from "@/lib/i18n/translations";

export function distributionLabels(locale: Locale) {
  return {
    me: translations["dashboard.me"][locale],
    rival: translations["dashboard.rival"][locale],
    modeRank: translations["dashboard.distribution.modeRank"][locale],
    modeScoreRate: translations["dashboard.distribution.modeScoreRate"][locale],
    chartBar: translations["dashboard.distribution.chartBar"][locale],
    chartPie: translations["dashboard.distribution.chartPie"][locale],
    zoomOut: translations["dashboard.distribution.zoomOut"][locale],
    zoomIn: translations["dashboard.distribution.zoomIn"][locale],
  };
}

export function historyLabels(locale: Locale) {
  return {
    granularity: translations["filter.granularity"][locale],
    day: { title: translations["dashboard.bpiBoxStats.titleDay"][locale], label: translations["filter.granularity.day"][locale] },
    week: { title: translations["dashboard.bpiBoxStats.titleWeek"][locale], label: translations["filter.granularity.week"][locale] },
    month: { title: translations["dashboard.bpiBoxStats.titleMonth"][locale], label: translations["filter.granularity.month"][locale] },
    upper: translations["dashboard.bpiBoxStats.upper"][locale],
    top25: translations["dashboard.bpiBoxStats.top25"][locale],
    periodBpi: translations["dashboard.bpiBoxStats.periodBpi"][locale],
    top75: translations["dashboard.bpiBoxStats.top75"][locale],
    lower: translations["dashboard.bpiBoxStats.lower"][locale],
    efficiency: translations["dashboard.bpiBoxStats.efficiency"][locale],
    count: translations["dashboard.bpiBoxStats.count"][locale],
    efficiencyPct: translations["dashboard.bpiBoxStats.efficiencyPct"][locale],
    band2575: translations["dashboard.bpiBoxStats.band2575"][locale],
    minMax: translations["dashboard.bpiBoxStats.minMax"][locale],
    songUnit: translations["dashboard.songUnit"][locale],
  };
}
