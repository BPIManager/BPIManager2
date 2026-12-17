import { useCallback, useMemo, useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Note } from "@/types/videoAnalysis/chart";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import ChartView, {
  type ChartFocus,
} from "@/components/partials/common/Charts/ChartView";
import { revealInChart } from "@/components/partials/common/Charts/ChartView/reveal";
import {
  knownScreenLane,
  laneKnown,
  noteScreenLane,
} from "@/lib/videoAnalysis/lanes/timeline";
import { keepsLaneOrder } from "@/lib/videoAnalysis/analysis/elements";
import ColorLegend from "./ColorLegend";
import FilterChips from "./FilterChips";
import JudgeTable from "./JudgeTable";
import JudgeTimeline from "./JudgeTimeline";
import { markStyle } from "./markStyle";
import { DEFAULT_FILTER, isVisible, type ViewFilter } from "./filters";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

type Props = { result: PlaybackResult };

/**
 * 判定の推移と、判定を重ねた譜面。判定の一覧は横に開閉でき、表示する判定と配置（プレー時・元の譜面）を切り替えられる。
 * 一覧の行・推移の点や棒を押すと、譜面のそのノーツ・小節へ移って目立たせる
 */
export default function ResultBrowser({ result }: Props) {
  const { t } = useTranslation();
  const { chart, analysis, mapping } = result;
  const [filter, setFilter] = useState<ViewFilter>(DEFAULT_FILTER);
  const [played, setPlayed] = useState(true);
  const [focused, setFocused] = useState<ChartFocus | null>(null);
  // 判定の一覧は横に開くサイドバー（はじめは閉じて、譜面を広く見せる）
  const [listOpen, setListOpen] = useState(false);

  const rows = useMemo(
    () =>
      chart.notes.flatMap((note) => {
        const judged = analysis.judged.get(note.index);
        return judged && isVisible(judged, filter)
          ? [{ note, judged, screenLane: knownScreenLane(note, mapping) }]
          : [];
      }),
    [chart, analysis, mapping, filter],
  );
  const laneOf = useCallback(
    (note: Note) => (played ? noteScreenLane(note, mapping) : note.lane),
    [played, mapping],
  );
  const known = useCallback(
    (note: Note) => !played || laneKnown(note, mapping),
    [played, mapping],
  );
  const markOf = useCallback(
    (note: Note) => {
      const j = analysis.judged.get(note.index);
      return j && isVisible(j, filter)
        ? markStyle({
            judge: j.judge,
            timing: j.timing,
            ambiguous: j.group.length > 0,
          })
        : null;
    },
    [analysis, filter],
  );

  const focus = (kind: ChartFocus["kind"], id: number) => {
    // at は同じ所をもう一度押したときにも目立たせ直すためのもの
    setFocused({ kind, id, at: Date.now() });
    revealInChart(kind, id);
  };

  return (
    <>
      <JudgeTimeline
        chart={chart}
        analysis={analysis}
        layoutKept={keepsLaneOrder(mapping)}
        onNote={(i) => focus("note", i)}
        onMeasure={(m) => focus("measure", m)}
      />
      <Flex as="section" aria-labelledby="va-browser" direction="col" gap={4}>
        <Flex wrap="wrap" align="center" justify="between" gap={3}>
          <Text as="h3" id="va-browser" textStyle="title">
            {t("videoAnalysis.browser.title")}
          </Text>
          <Flex wrap="wrap" align="center" gap={2}>
            <ColorLegend />
            <Flex align="center" gap={2} padX="sm">
              <Switch
                id="played-layout"
                checked={played}
                onCheckedChange={setPlayed}
              />
              <Box asChild textStyle="body">
                <Label htmlFor="played-layout">
                  {t("videoAnalysis.browser.played")}
                </Label>
              </Box>
            </Flex>
            <Button
              variant="outline"
              size="sm"
              aria-expanded={listOpen}
              aria-controls="va-judge-list"
              onClick={() => setListOpen((v) => !v)}
            >
              {listOpen ? (
                <PanelLeftClose aria-hidden />
              ) : (
                <PanelLeftOpen aria-hidden />
              )}
              {t("videoAnalysis.browser.list")}
            </Button>
          </Flex>
        </Flex>
        <FilterChips value={filter} onChange={setFilter} />
        <Grid
          gap={3}
          cols={{
            lg: listOpen ? "[minmax(0,22rem)_minmax(0,1fr)]" : undefined,
          }}
        >
          {listOpen && (
            <Box as="aside" id="va-judge-list" minW={0}>
              <JudgeTable
                rows={rows}
                played={played}
                onFocus={(i) => focus("note", i)}
              />
            </Box>
          )}
          <ChartView
            chart={chart}
            markOf={markOf}
            laneOf={laneOf}
            known={known}
            focus={focused}
          />
        </Grid>
      </Flex>
    </>
  );
}
