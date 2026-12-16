import type { SiteStatsPeriod } from "@/types/siteStats";
import type { TranslationKey } from "@/lib/i18n/translations";
import { useTranslation } from "@/hooks/common/useTranslation";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";

const PERIOD_LABEL_KEYS: Record<SiteStatsPeriod, TranslationKey> = {
  all: "siteInfo.period.all",
  d90: "siteInfo.period.d90",
  d30: "siteInfo.period.d30",
  d7: "siteInfo.period.d7",
};
const PERIODS: SiteStatsPeriod[] = ["all", "d90", "d30", "d7"];

function PeriodTabs({
  value,
  onChange,
}: {
  value: SiteStatsPeriod;
  onChange: (p: SiteStatsPeriod) => void;
}) {
  const { t } = useTranslation();
  return (
    <SegmentedControl
      size="sm"
      label="期間"
      value={value}
      onChange={onChange}
      options={PERIODS.map((p) => ({
        value: p,
        label: t(PERIOD_LABEL_KEYS[p]),
      }))}
    />
  );
}

export default PeriodTabs;
