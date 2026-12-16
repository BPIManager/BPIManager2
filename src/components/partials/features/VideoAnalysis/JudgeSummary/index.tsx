import { useTranslation } from "@/hooks/common/useTranslation";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

type Props = { analysis: Analysis };

/**
 * 判定の内訳。EX スコアを大きく、判定の数を 1 列に並べ、FAST/SLOW はその割合の帯で示す。
 * EX スコアはカンマ区切りにしない
 */
export default function JudgeSummary({ analysis }: Props) {
  const { t } = useTranslation();
  const f = analysis.final;
  const miss = [...analysis.judged.values()].filter(
    (j) => j.judge === "poor",
  ).length;
  const items: { label: string; value: number; tone?: string }[] = [
    { label: "PGREAT", value: f.pg },
    { label: "GREAT", value: f.gr, tone: JUDGE_TEXT.gr },
    { label: "GOOD", value: f.gd, tone: JUDGE_TEXT.gd },
    { label: "BAD", value: f.bd, tone: JUDGE_TEXT.bd },
    {
      label: t("videoAnalysis.summary.missPoor"),
      value: miss,
      tone: JUDGE_TEXT.poor,
    },
    {
      label: t("videoAnalysis.summary.emptyPoor"),
      value: analysis.emptyPoor.length,
    },
    { label: t("videoAnalysis.summary.missCount"), value: f.bd + f.pr },
  ];
  const timed = f.fast + f.slow;
  return (
    <Flex as="section" direction="col" gap={4}>
      <Grid
        as="dl"
        gap={{ base: 6, lg: 8 }}
        cols={{ lg: "[auto_minmax(0,1fr)]" }}
        align={{ lg: "end" }}
      >
        <Flex direction="col" gap={1}>
          <Text as="dt" textStyle="lead" tone="muted">
            {t("videoAnalysis.summary.ex")}
          </Text>
          <Text as="dd" textStyle="hero" numeric>
            {f.pg * 2 + f.gr}
          </Text>
        </Flex>
        <Grid cols={{ base: 4, sm: 7 }} gapY={4}>
          {items.map((it) => (
            <Flex
              key={it.label}
              minW={0}
              direction="col"
              gap={1}
              rule="left"
              padL="md"
            >
              <Text as="dt" truncate textStyle="body" tone="muted">
                {it.label}
              </Text>
              <Text as="dd" textStyle="display" numeric className={it.tone}>
                {it.value}
              </Text>
            </Flex>
          ))}
        </Grid>
      </Grid>
      <Flex direction="col" gap={2}>
        <Flex align="baseline" justify="between" textStyle="heading">
          <span className={TIMING_TEXT.fast}>
            FAST <Text numeric>{f.fast}</Text>
          </span>
          <span className={TIMING_TEXT.slow}>
            SLOW <Text numeric>{f.slow}</Text>
          </span>
        </Flex>
        <Swatch
          display="flex"
          paint="track"
          h={1.5}
          gap={0.5}
          overflow="hidden"
          aria-hidden
        >
          {timed > 0 && (
            <>
              <Swatch
                paint="current"
                shape="square"
                className={TIMING_TEXT.fast}
                style={{ flexGrow: f.fast }}
              />
              <Swatch
                paint="current"
                shape="square"
                className={TIMING_TEXT.slow}
                style={{ flexGrow: f.slow }}
              />
            </>
          )}
        </Swatch>
      </Flex>
    </Flex>
  );
}
