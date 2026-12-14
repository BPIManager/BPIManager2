import { useTranslation } from "@/hooks/common/useTranslation";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import {
  JUDGE_TEXT_COLOR,
  TIMING_TEXT,
  TIMING_TEXT_COLOR,
} from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
  const items: {
    label: string;
    value: number;
    tone?: (typeof JUDGE_TEXT_COLOR)[keyof typeof JUDGE_TEXT_COLOR];
  }[] = [
    { label: "PGREAT", value: f.pg },
    { label: "GREAT", value: f.gr, tone: JUDGE_TEXT_COLOR.gr },
    { label: "GOOD", value: f.gd, tone: JUDGE_TEXT_COLOR.gd },
    { label: "BAD", value: f.bd, tone: JUDGE_TEXT_COLOR.bd },
    {
      label: t("videoAnalysis.summary.missPoor"),
      value: miss,
      tone: JUDGE_TEXT_COLOR.poor,
    },
    {
      label: t("videoAnalysis.summary.emptyPoor"),
      value: analysis.emptyPoor.length,
    },
    { label: t("videoAnalysis.summary.missCount"), value: f.bd + f.pr },
  ];
  const timed = f.fast + f.slow;
  return (
    <Stack asChild gap="2xl">
      <section>
        <Grid asChild gap="3xl">
          <dl className="lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-10">
            <Stack gap="xs">
              <Text as="dt" variant="inherit" size="sm" color="muted">
                {t("videoAnalysis.summary.ex")}
              </Text>
              <Text
                as="dd"
                variant="inherit"
                family="mono"
                size="5xl"
                weight="black"
                tabular
              >
                {f.pg * 2 + f.gr}
              </Text>
            </Stack>
            <Grid gapY="xl" columns={4} smColumns={7}>
              {items.map((it) => (
                <Stack
                  key={it.label}
                  borderSide="start"
                  paddingLeft="lg"
                  gap="xs"
                  minWidth="0"
                  border="default"
                >
                  <Text
                    as="dt"
                    variant="inherit"
                    truncate
                    size="xs"
                    color="muted"
                  >
                    {it.label}
                  </Text>
                  <Text
                    as="dd"
                    variant="inherit"
                    family="mono"
                    size="xl"
                    weight="bold"
                    tabular
                    color={it.tone}
                  >
                    {it.value}
                  </Text>
                </Stack>
              ))}
            </Grid>
          </dl>
        </Grid>
        <Stack gap="md">
          <Inline
            textSize="sm"
            textWeight="bold"
            gap="none"
            align="baseline"
            justify="between"
          >
            <Text as="span" variant="inherit" color={TIMING_TEXT_COLOR.fast}>
              FAST{" "}
              <Text variant="inherit" family="mono" tabular>
                {f.fast}
              </Text>
            </Text>
            <Text as="span" variant="inherit" color={TIMING_TEXT_COLOR.slow}>
              SLOW{" "}
              <Text variant="inherit" family="mono" tabular>
                {f.slow}
              </Text>
            </Text>
          </Inline>
          <Inline
            height="1.5"
            overflow="hidden"
            aria-hidden
            gap="micro"
            align="stretch"
            radius="full"
            surface="raised"
          >
            {timed > 0 && (
              <>
                <Text
                  variant="inherit"
                  as="span"
                  className={cn("bg-current", TIMING_TEXT.fast)}
                  style={{ flexGrow: f.fast }}
                />
                <Text
                  variant="inherit"
                  as="span"
                  className={cn("bg-current", TIMING_TEXT.slow)}
                  style={{ flexGrow: f.slow }}
                />
              </>
            )}
          </Inline>
        </Stack>
      </section>
    </Stack>
  );
}
