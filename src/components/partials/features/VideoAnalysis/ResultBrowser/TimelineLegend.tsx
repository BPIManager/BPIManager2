import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import { JUDGE_FILL } from "@/constants/theme/judgeColors";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

const W = 56;
const H = 34;

/** 判定の推移と同じ描き方の見本 */
const SAMPLES: Record<string, React.ReactNode> = {
  dots: (
    <>
      <Box asChild stroke="bpim-muted">
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} />
      </Box>
      <rect x="12" y="9" width="3" height="4" className={JUDGE_FILL.gr} />
      <rect
        x="24"
        y="15"
        width="3"
        height="4"
        className={JUDGE_FILL.pg}
        opacity={0.35}
      />
      <rect x="38" y="23" width="3" height="4" className={JUDGE_FILL.gd} />
    </>
  ),
  average: (
    <>
      <Box asChild stroke="bpim-muted">
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} />
      </Box>
      <Box asChild stroke="bpim-text">
        <path
          d={`M4 ${H / 2 + 4} C18 ${H / 2 - 8}, 32 ${H / 2 + 8}, 52 ${H / 2 - 3}`}
          fill="none"
          strokeWidth="2"
        />
      </Box>
    </>
  ),
  band: (
    <>
      <Box asChild fill="bpim-surface-2">
        <rect x="0" y="9" width={W} height="16" />
      </Box>
      <Box asChild fill="bpim-border">
        <rect x="0" y="13" width={W} height="8" opacity={0.5} />
      </Box>
      <Box asChild stroke="bpim-muted">
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} />
      </Box>
    </>
  ),
  bars: (
    <>
      <Box asChild fill="bpim-border">
        <rect x="10" y="10" width="10" height="24" />
      </Box>
      <Box asChild fill="bpim-border">
        <rect x="24" y="4" width="10" height="30" />
      </Box>
      <Box asChild fill="bpim-border">
        <rect x="38" y="14" width="10" height="20" />
      </Box>
    </>
  ),
  loss: (
    <>
      <Box asChild fill="bpim-border">
        <rect x="10" y="10" width="10" height="24" />
      </Box>
      <rect x="10" y="26" width="10" height="4" className={JUDGE_FILL.gd} />
      <rect x="10" y="30" width="10" height="4" className={JUDGE_FILL.poor} />
      <Box asChild fill="bpim-border">
        <rect x="24" y="4" width="10" height="30" />
      </Box>
      <rect x="24" y="24" width="10" height="10" className={JUDGE_FILL.gr} />
    </>
  ),
};

const GROUPS = [
  { key: "timing", rows: ["dots", "average", "band"] },
  { key: "measures", rows: ["bars", "loss"] },
] as const;

const key = (k: string) => k as TranslationKey;

/** 判定の推移の見方。点・線・帯・棒の意味を、グラフと同じ描き方の見本で示す */
export default function TimelineLegend() {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      size="lg"
      title={t("videoAnalysis.timeline.legend.title")}
      description={t("videoAnalysis.timeline.legend.desc")}
      trigger={
        <Button variant="ghost" size="sm">
          <CircleHelp aria-hidden />
          {t("videoAnalysis.timeline.legend.open")}
        </Button>
      }
    >
      <Flex direction="col" gap={6}>
        {GROUPS.map((g) => (
          <Flex as="section" key={g.key} direction="col" gap={3}>
            <Text as="h3" textStyle="bodyStrong" tone="muted">
              {t(key(`videoAnalysis.timeline.legend.${g.key}`))}
            </Text>
            <Flex as="ul" direction="col" gap={3}>
              {g.rows.map((r) => (
                <Flex as="li" key={r} align="center" gap={3}>
                  <Surface asChild variant="plain" shrink={0}>
                    <svg
                      width={W}
                      height={H}
                      viewBox={`0 0 ${W} ${H}`}
                      aria-hidden
                    >
                      {SAMPLES[r]}
                    </svg>
                  </Surface>
                  <Flex as="span" minW={0} direction="col" gap={0.5}>
                    <Text textStyle="heading">
                      {t(key(`videoAnalysis.timeline.legend.${r}.title`))}
                    </Text>
                    <Text textStyle="body" tone="muted">
                      {t(key(`videoAnalysis.timeline.legend.${r}.desc`))}
                    </Text>
                  </Flex>
                </Flex>
              ))}
            </Flex>
          </Flex>
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}
