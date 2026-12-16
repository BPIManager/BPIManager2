import { useTranslation } from "@/hooks/common/useTranslation";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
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
    <Flex as="section" direction="col" gap={5}>
      <Grid
        as="dl"
        gap={{ base: 6, lg: 10 }}
        cols={{ lg: "[auto_minmax(0,1fr)]" }}
        align={{ lg: "end" }}
      >
        <Flex direction="col" gap={1}>
          <Text as="dt" fontSize="sm" color="bpim-muted">
            {t("videoAnalysis.summary.ex")}
          </Text>
          <Text
            as="dd"
            fontFamily="mono"
            fontSize="5xl"
            fontWeight="black"
            tabularNums
          >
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
              borderL
              borderColor="bpim-border"
              pl={3}
            >
              <Text as="dt" truncate fontSize="xs" color="bpim-muted">
                {it.label}
              </Text>
              <Text
                as="dd"
                fontFamily="mono"
                fontSize="xl"
                fontWeight="bold"
                tabularNums
                className={it.tone}
              >
                {it.value}
              </Text>
            </Flex>
          ))}
        </Grid>
      </Grid>
      <Flex direction="col" gap={2}>
        <Flex
          align="baseline"
          justify="between"
          fontSize="sm"
          fontWeight="bold"
        >
          <span className={TIMING_TEXT.fast}>
            FAST{" "}
            <Text fontFamily="mono" tabularNums>
              {f.fast}
            </Text>
          </span>
          <span className={TIMING_TEXT.slow}>
            SLOW{" "}
            <Text fontFamily="mono" tabularNums>
              {f.slow}
            </Text>
          </span>
        </Flex>
        <Flex
          h={1.5}
          gap={0.5}
          overflow="hidden"
          rounded="full"
          bg="bpim-surface-2"
          aria-hidden
        >
          {timed > 0 && (
            <>
              <Text
                bg="current"
                className={TIMING_TEXT.fast}
                style={{ flexGrow: f.fast }}
              />
              <Text
                bg="current"
                className={TIMING_TEXT.slow}
                style={{ flexGrow: f.slow }}
              />
            </>
          )}
        </Flex>
      </Flex>
    </Flex>
  );
}
