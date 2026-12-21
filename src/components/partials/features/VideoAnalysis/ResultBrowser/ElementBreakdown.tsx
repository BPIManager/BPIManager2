import { useMemo, useState } from "react";
import { analyzeChart, ELEMENT_LABELS, rankMeasures, STRONG } from "@bpim/chart-detect";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { JUDGE_FILL } from "@/constants/theme/judgeColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import { elementNotes, MIN_ELEMENT_NOTES, playedChart } from "@/lib/videoAnalysis/analysis/elements";
import { addNote, emptyTally, exRate, poorRate } from "@/lib/videoAnalysis/analysis/tally";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import type { Chart } from "@/types/videoAnalysis/chart";
import type { LaneMapping } from "@/types/videoAnalysis/lanes";
import type { Tally } from "@/types/videoAnalysis/summary";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import RateRing from "@/components/ui/complex/data/rate-ring/rate-ring";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import ScrollStrip from "@/components/ui/complex/layout/scroll-strip/scroll-strip";
import DisclosureChevron from "@/components/ui/complex/navigation/disclosure-chevron/disclosure-chevron";
import { LOSS_ORDER } from "./lossOrder";

const VIEW_W = 1000;
const ROW_H = 60;

type Props = {
  chart: Chart;
  analysis: Analysis;
  mapping: LaneMapping;
  /** 上のグラフと横軸を揃える小節番号 */
  measures: number[];
  onMeasure: (measure: number) => void;
};

/** 開閉できる要素別の欄。開いたときにだけ解析する */
export default function ElementBreakdown(props: Props) {
  const { t } = useTranslation();
  return (
    <Collapsible>
      <CollapsibleTrigger asChild>
        <Box asChild group w="full" justify="start" tone="muted">
          <Button variant="ghost" size="sm">
            {t("videoAnalysis.timeline.elements")}
            <DisclosureChevron />
          </Button>
        </Box>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Content {...props} />
      </CollapsibleContent>
    </Collapsible>
  );
}

/** 要素ごとの強さの推移（棒の高さ = 強さ、色 = その要素のノーツの判定の割合）と、EX スコア率の円 */
function Content({ chart, analysis, mapping, measures, onMeasure }: Props) {
  const { t, tFormat } = useTranslation();
  const rows = useMemo(() => {
    const detected = analyzeChart(playedChart(chart, mapping));
    const ranks = rankMeasures(detected);
    return elementNotes(chart, mapping)
      .map(({ element, notes }) => {
        const tally = emptyTally();
        const byMeasure = new Map<number, Tally>();
        for (const note of notes) {
          addNote(tally, analysis, note);
          const at = byMeasure.get(note.measure) ?? emptyTally();
          addNote(at, analysis, note);
          byMeasure.set(note.measure, at);
        }
        const rank = new Map(detected.measures.map((m, i) => [m, ranks[element][i]!]));
        const strong = ranks[element].filter((r) => r >= STRONG).length;
        return { element, tally, byMeasure, rank, strong };
      })
      .sort(
        (a, b) =>
          Number(a.tally.notes < MIN_ELEMENT_NOTES) - Number(b.tally.notes < MIN_ELEMENT_NOTES) ||
          b.strong - a.strong ||
          b.tally.notes - a.tally.notes,
      );
  }, [chart, analysis, mapping]);
  const total = useMemo(() => {
    const all = emptyTally();
    for (const n of chart.notes) addNote(all, analysis, n);
    return all;
  }, [chart, analysis]);
  const bw = VIEW_W / Math.max(1, measures.length);
  // ノーツの少ない要素は、押すまで出さない
  const [showAll, setShowAll] = useState(false);
  const main = rows.filter((r) => r.tally.notes >= MIN_ELEMENT_NOTES);
  const shown = showAll ? rows : main;

  const ring = (key: string, label: string, tally: Tally) => (
    <RateRing
      key={key}
      label={label}
      rate={exRate(tally)}
      help={
        tally.notes < MIN_ELEMENT_NOTES && (
          <HelpTooltip>{tFormat("videoAnalysis.tally.fewNotes", { n: MIN_ELEMENT_NOTES })}</HelpTooltip>
        )
      }
    >
      <Text textStyle="body" tone="muted" numeric>
        {tFormat("videoAnalysis.song.notes", { n: tally.notes })}
      </Text>
      <Text textStyle="body" tone="muted" numeric>
        POOR {(poorRate(tally) * 100).toFixed(1)}%
      </Text>
      <Text textStyle="body" tone="muted" numeric>
        F {tally.fast} / S {tally.slow}
      </Text>
    </RateRing>
  );

  return (
    <Flex direction="col" gap={6}>
      <Grid cols="[2.75rem_minmax(0,1fr)]" gapX={2} gapY={1}>
        {shown.map(({ element, byMeasure, rank }) => (
          <Box key={element} display="contents">
            <span aria-hidden />
            <Text textStyle="body">{ELEMENT_LABELS[element]}</Text>
            <span aria-hidden />
            <Box asChild display="block" h={12} w="full" cursor="pointer">
              <svg viewBox={`0 0 ${VIEW_W} ${ROW_H}`} preserveAspectRatio="none" role="group" aria-label={ELEMENT_LABELS[element]}>
                {measures.map((m, i) => {
                  const height = ((rank.get(m) ?? 0) / 100) * ROW_H;
                  if (height <= 0) return null;
                  const at = byMeasure.get(m);
                  const x = i * bw + bw * 0.12;
                  const w = bw * 0.76;
                  let y = ROW_H;
                  return (
                    <g
                      key={m}
                      role="button"
                      tabIndex={0}
                      aria-label={tFormat("videoAnalysis.timeline.measure", { n: m })}
                      onClick={() => onMeasure(m)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onMeasure(m);
                        }
                      }}
                    >
                      <title>{tFormat("videoAnalysis.timeline.measure", { n: m })}</title>
                      <rect x={i * bw} y="0" width={bw} height={ROW_H} fill="transparent" />
                      <Box asChild fill="bpim-border">
                        <rect x={x} y={ROW_H - height} width={w} height={height} />
                      </Box>
                      {at &&
                        LOSS_ORDER.map((k) => {
                          const n = at[k as "gr" | "gd" | "bd" | "poor"];
                          if (!n) return null;
                          const h = (n / at.notes) * height;
                          y -= h;
                          return <rect key={k} x={x} y={y} width={w} height={h} className={JUDGE_FILL[k]} />;
                        })}
                    </g>
                  );
                })}
              </svg>
            </Box>
          </Box>
        ))}
      </Grid>
      <ScrollStrip>
        <Flex gap={4} wrap={{ base: "nowrap", md: "wrap" }} justify={{ md: "evenly" }}>
          {ring("total", t("videoAnalysis.tally.total"), total)}
          {shown.map(({ element, tally }) =>
            ring(element, ELEMENT_LABELS[element], tally),
          )}
        </Flex>
      </ScrollStrip>
      {main.length < rows.length && (
        <Button variant="ghost" size="sm" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
          {showAll ? t("videoAnalysis.timeline.elementsLess") : tFormat("videoAnalysis.timeline.elementsMore", { n: rows.length - main.length })}
        </Button>
      )}
    </Flex>
  );
}
