import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { strongRuns, type ElementId } from "@bpim/chart-detect";
import type { Note } from "@bpim/textage";
import ChartView, {
  type ChartFocus,
  type ChartPin,
  type MeasureFrame,
  type SpotAnchor,
} from "@/components/partials/common/Charts/ChartView";
import { revealInChart } from "@/components/partials/common/Charts/ChartView/reveal";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ELEMENT_SLOTS } from "@/constants/theme/elementColors";
import type { SongNote } from "@/hooks/songs/useSongNotes";
import type { ChartElements, SongChart } from "@/services/swr/songs/chart";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { rankElements } from "@/utils/songs/chartElements";
import { tempoChanges } from "@/utils/songs/tempoChanges";
import ElementGraph from "./ElementGraph";
import SpotComments, { type ChartComments } from "./SpotComments";
import { MainElements, SelectedSections } from "./ui";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface ChartBrowserProps {
  data: SongChart;
  /** はじめに選んでおく要素 */
  element?: ElementId;
  /** はじめに見せる小節 */
  measure?: number;
  /** 譜面の外から目立たせる所 */
  jump?: ChartFocus | null;
  /** 譜面に付けるコメント。付けられない譜面では渡さない */
  comments?: ChartComments;
  /** 鍵盤を入れ替えて見せる 1P の並び */
  pattern?: string;
  /** サイドによらずこの配置番号で見せる */
  ticket?: string;
}

/** 選んだ要素の枠の順番。外した枠は null にして、ほかの要素の色を変えない */
type Slots = (ElementId | null)[];

function initialSlots(
  elements: ChartElements | null,
  element?: ElementId,
): Slots {
  const summary = elements?.summary ?? [];
  const main = rankElements(summary).filter((e) =>
    summary.some((s) => s.element === e && s.main),
  );
  // 主な要素でないものを選んで開いたときは、主な要素の最後の枠と入れ替える
  const picked =
    element && !main.includes(element)
      ? [...main.slice(0, ELEMENT_SLOTS.length - 1), element]
      : main;
  return ELEMENT_SLOTS.map((_, i) => picked[i] ?? null);
}

const NO_NOTES: SongNote[] = [];

/** 譜面の上の位置ごとのコメントの数 */
function toPins(notes: SongNote[]): ChartPin[] {
  const pins = new Map<string, ChartPin>();
  for (const { measure, pos } of notes) {
    if (measure === null || pos === null) continue;
    const key = `${measure}-${pos}`;
    pins.set(key, { measure, pos, count: (pins.get(key)?.count ?? 0) + 1 });
  }
  return [...pins.values()];
}

/** 要素の強弱のグラフと譜面。グラフで選んだ要素の強い区間を、譜面の上で枠で囲む */
function ChartBrowser({
  data: { chart, elements },
  element,
  measure,
  jump,
  comments,
  pattern,
  ticket,
}: ChartBrowserProps) {
  const [slots, setSlots] = useState<Slots>(() =>
    initialSlots(elements, element),
  );
  const [marked, setMarked] = useState(true);
  const [focus, setFocus] = useState<ChartFocus | null>(
    measure ? { kind: "measure", id: measure, at: 0 } : null,
  );

  const [spot, setSpot] = useState<SongNoteSpot | null>(null);
  const anchor = useRef<SpotAnchor>(null!);
  const order = useMemo(
    () => rankElements(elements?.summary ?? []),
    [elements],
  );
  const notes = comments?.notes ?? NO_NOTES;
  const pins = useMemo(() => toPins(notes), [notes]);
  const shown = jump && jump.at > (focus?.at ?? 0) ? jump : focus;

  useEffect(() => {
    if (measure) revealInChart("measure", measure);
  }, [measure]);

  const toggle = useCallback((e: ElementId) => {
    setSlots((prev) => {
      if (prev.includes(e)) return prev.map((x) => (x === e ? null : x));
      const free = prev.indexOf(null);
      const at = free >= 0 ? free : prev.length - 1;
      return prev.map((x, i) => (i === at ? e : x));
    });
  }, []);

  const show = useCallback((m: number) => {
    // at は同じ小節をもう一度押したときにも目立たせ直すためのもの
    setFocus({ kind: "measure", id: m, at: Date.now() });
    revealInChart("measure", m);
  }, []);

  const openSpot = useCallback((at: SongNoteSpot, to: SpotAnchor) => {
    anchor.current = to;
    setSpot(at);
  }, []);

  const tempos = useMemo(() => tempoChanges(chart), [chart]);
  const frames = useMemo(() => {
    if (!elements) return [];
    const { analysis, ranks } = elements;
    return slots.flatMap((e, slot): MeasureFrame[] =>
      e
        ? strongRuns(ranks[e]).map(({ from, to }) => ({
            from: analysis.measures[from]!,
            to: analysis.measures[to]!,
            slot,
            className: ELEMENT_SLOTS[slot]!.stroke,
            dash: ELEMENT_SLOTS[slot]!.dash,
          }))
        : [],
    );
  }, [elements, slots]);

  const counted = useMemo(
    () => slots.map((e) => new Set(e ? elements?.analysis.notes[e] : [])),
    [elements, slots],
  );
  const markOf = useCallback(
    (note: Note) => {
      const slot = marked ? counted.findIndex((s) => s.has(note.index)) : -1;
      return slot >= 0
        ? { className: ELEMENT_SLOTS[slot]!.fill, fillOpacity: 0.75 }
        : null;
    },
    [marked, counted],
  );

  return (
    <Flex direction="col" gap={4}>
      {elements ? (
        <Flex asChild direction="col" gap={3} p={4}>
          <DashCard as="section">
            <MainElements summary={elements.summary} />
            <ElementGraph
              elements={elements}
              order={order}
              picked={element}
              slots={slots}
              onToggle={toggle}
              onMeasure={show}
            />
            <SelectedSections
              summary={elements.summary}
              slots={slots}
              onMeasure={show}
            />
          </DashCard>
        </Flex>
      ) : (
        <Text
          as="p"
          rounded="xl"
          border
          borderColor="bpim-border"
          bg="bpim-surface"
          p={4}
          fontSize="sm"
          color="bpim-muted"
        >
          BPM の情報を読み取れないため、この譜面の要素は解析できません
        </Text>
      )}
      <Flex as="section" direction="col" gap={3}>
        <Text as="h3" fontSize="sm" fontWeight="bold" color="bpim-text">
          譜面
        </Text>
        {comments && (
          <Text as="p" fontSize="xs" color="bpim-muted">
            譜面を押すと、その場所にコメントを付けられます
          </Text>
        )}
        <ChartView
          chart={chart}
          markOf={markOf}
          pattern={pattern}
          ticket={ticket}
          frames={frames}
          tempos={tempos}
          focus={shown}
          pins={pins}
          spot={spot}
          onSpot={comments && openSpot}
          toolbar={
            elements && (
              <Flex align="center" gap={2}>
                <Switch
                  id="mark-notes"
                  checked={marked}
                  onCheckedChange={setMarked}
                />
                <Box asChild fontSize="xs">
                  <Label htmlFor="mark-notes">対象ノーツをハイライト</Label>
                </Box>
              </Flex>
            )
          }
        />
        {comments && (
          <SpotComments
            spot={spot}
            anchor={anchor}
            comments={comments}
            onClose={() => setSpot(null)}
          />
        )}
      </Flex>
    </Flex>
  );
}

export default ChartBrowser;
