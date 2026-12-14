import type { SiteStatsPeriod } from "@/types/siteStats";
import type { TranslationKey } from "@/lib/i18n/translations";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Inline
      overflow="hidden"
      radius="base"
      textSize="10px"
      gap="none"
      align="stretch"
      border="default"
    >
      {PERIODS.map((p) => (
        <Button
          variant="unstyled"
          radius="control"
          key={p}
          onClick={() => onChange(p)}
          paddingX={"md"}
          paddingY={"micro"}
          transition={"colors"}
          background={value === p ? "primary" : undefined}
          foreground={
            !(value === p) ? "muted" : value === p ? "surface" : undefined
          }
          hoverBackground={!(value === p) ? "overlay-base" : undefined}
        >
          {t(PERIOD_LABEL_KEYS[p])}
        </Button>
      ))}
    </Inline>
  );
}

export default PeriodTabs;
