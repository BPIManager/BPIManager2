import {
  memo,
  useMemo,
  type MouseEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import type { Chart, Hold, Note } from "@bpim/textage";
import { ExternalLink, MessageSquare } from "lucide-react";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import { NOTE_FILL, noteFill } from "@/constants/theme/judgeColors";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { CHART_ZOOM_DEFAULT, useChartZoom } from "@/hooks/songs/useChartZoom";
import ChartZoomSlider from "@/components/partials/common/Charts/ChartZoomSlider";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { useFormatSpot } from "@/hooks/songs/useFormatSpot";
import { useTranslation } from "@/hooks/common/useTranslation";
import { screenLanes, ticketOf, type PlaySide } from "@/utils/songs/laneLayout";
import FocusPulse from "@/components/ui/complex/media/focus-pulse/focus-pulse";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { Badge } from "@/components/ui/badge";
import { groupBy } from "@/utils/common/groupBy";

/** レーンの幅（皿・白鍵・黒鍵）。textage と同じ並び */
const LW = [22, 14, 12, 14, 12, 14, 12, 14];
const LX = LW.map((_, i) => LW.slice(0, i).reduce((a, b) => a + b, 0));
const LANE_W = LX[7]! + LW[7]!;
/** 2P は皿を右端に置き、鍵盤を左から詰める */
const LX_2P = LW.map((_, i) => (i === 0 ? LANE_W - LW[0]! : LX[i]! - LW[0]!));
const laneXs = (side: PlaySide) => (side === "2P" ? LX_2P : LX);
const NOTE_H = 4;
/** 1 列に入れる長さの上限（px）。4/4 の 4 小節ぶん。textage と同じく、縮尺を変えても列の高さは変えずに入る小節数を変える */
const COL_PX = 4 * 128 * CHART_ZOOM_DEFAULT;
const LABEL_W = 24;
/** コメントの印を置く幅と、印の大きさ（px） */
const PIN_W = 26;
const PIN_SIZE = 24;
/** 譜面を押した位置をそろえる単位（16分 = 8） */
const SPOT_STEP = 8;
/** CN・BSS・MSS の帯の、レーンの幅からの細り（px）と濃さ */
const HOLD_INSET = 2;
const HOLD_OPACITY = 0.45;
/** 区間の枠の太さと、枠どうしを重ねずに内側へずらす幅（px） */
const FRAME_W = 3;
const FRAME_STEP = 4;
/** BPM の数字の高さ（px） */
const TEMPO_H = 12;

/** ノーツに重ねる印の見た目 */
export type NoteMark = Pick<
  SVGProps<SVGRectElement>,
  "className" | "fillOpacity" | "strokeWidth" | "strokeDasharray"
>;

/** 小節 from〜to を囲む枠。slot は重なったときに内側へずらす順番（0 がいちばん外） */
export type MeasureFrame = {
  from: number;
  to: number;
  slot: number;
  className: string;
  dash?: string;
};

/** コメントのある位置 */
export type ChartPin = SongNoteSpot & { count: number };

/** 選んだ位置に吹き出しを付けるための足場（Popover の virtualRef に渡す） */
export type SpotAnchor = {
  contextElement: Element;
  getBoundingClientRect: () => DOMRect;
};

/** 1 小節の中に描く CN の帯（小節内の位置 from〜to） */
type HoldPiece = { hold: Hold; from: number; to: number };

/** BPM の変わり目と、変わったあとの BPM */
export type TempoMark = SongNoteSpot & { bpm: number };

type Props = {
  chart: Chart;
  /** ノーツに重ねる印。印を付けないノーツは null */
  markOf: (note: Note) => NoteMark | null;
  /** ノーツ → 表示するレーン */
  laneOf?: (note: Note) => number;
  /** 鍵盤を入れ替えて見せる 1P の並び（songPatterns.pattern）。2P では左右逆の配置番号で見せる */
  pattern?: string;
  /** サイドによらずこの配置番号で見せる。pattern より優先する */
  ticket?: string;
  /** 譜面の上の行の左側に置く操作 */
  toolbar?: ReactNode;
  /** 流れてきたレーンが分かっているか。分からないノーツは、推定のレーンに薄く描く */
  known?: (note: Note) => boolean;
  frames?: MeasureFrame[];
  tempos?: TempoMark[];
  focus: ChartFocus | null;
  pins?: ChartPin[];
  /** 選んでいる位置 */
  spot?: SongNoteSpot | null;
  /** 譜面の位置かコメントの印を押したとき */
  onSpot?: (spot: SongNoteSpot, anchor: SpotAnchor) => void;
};

const chartLane = (note: Note) => note.lane;
const always = () => true;
const NO_FRAMES: MeasureFrame[] = [];
const NO_PINS: ChartPin[] = [];
const NO_TEMPOS: TempoMark[] = [];

/** 目立たせる所。at は押した時刻で、同じ所をもう一度押しても点滅をやり直す */
export type ChartFocus = { kind: "note" | "measure"; id: number; at: number };

/** textage 風の譜面（下から上へ 4 小節ずつの列）。ノーツの印と、小節の区間を囲む枠を重ねられる */
function ChartView({
  chart,
  markOf,
  laneOf: laneOfProp = chartLane,
  pattern,
  ticket,
  toolbar,
  known = always,
  frames = NO_FRAMES,
  tempos = NO_TEMPOS,
  focus,
  pins = NO_PINS,
  spot = null,
  onSpot,
}: Props) {
  const formatSpot = useFormatSpot();
  const { tFormat } = useTranslation();
  const [side] = usePlaySide();
  const [scale] = useChartZoom();
  const lx = laneXs(side);
  const laneOf = useMemo(() => {
    const shown = ticket ?? (pattern && ticketOf(pattern, side));
    if (!shown) return laneOfProp;
    const lanes = screenLanes(shown);
    return (n: Note) => lanes[n.lane] ?? n.lane;
  }, [pattern, ticket, side, laneOfProp]);
  const columns = useMemo(() => {
    const ms = Object.keys(chart.measureLens)
      .map(Number)
      .filter((m) => m >= 1)
      .sort((a, b) => a - b);
    // 小節の長さの合計が上限を超える手前で次の列へ移す（変拍子でも列の高さがそろう）
    const max = COL_PX / scale;
    const cols: number[][] = [];
    let used = 0;
    for (const m of ms) {
      const len = chart.measureLens[m]!;
      if (cols.length === 0 || (used > 0 && used + len > max)) {
        cols.push([]);
        used = 0;
      }
      cols.at(-1)!.push(m);
      used += len;
    }
    return cols;
  }, [chart, scale]);
  const byMeasure = useMemo(
    () => groupBy(chart.notes, (n) => n.measure),
    [chart],
  );
  const holdsByMeasure = useMemo(() => holdPieces(chart), [chart]);
  const byIndex = useMemo(
    () => new Map(chart.notes.map((n) => [n.index, n])),
    [chart],
  );
  // 帯は始点（なければ終点）のノーツと同じレーンに描く（RANDOM で入れ替わったレーンに合わせる）
  const holdLane = (h: Hold) => {
    const n = byIndex.get(h.head ?? h.tail ?? -1);
    return n
      ? { lane: laneOf(n), known: known(n) }
      : { lane: h.lane, known: true };
  };
  const focusNote =
    focus?.kind === "note"
      ? chart.notes.find((n) => n.index === focus.id)
      : undefined;
  const focusMeasure =
    focus?.kind === "measure" ? focus.id : focusNote?.measure;

  return (
    <Flex minW={0} direction="col" gap={2}>
      <Flex wrap="wrap" align="center" justify="between" gap={2}>
        <Flex minW={0} wrap="wrap" align="center" gap={2}>
          {toolbar}
        </Flex>
        <Flex align="center" gap={3}>
          <ChartZoomSlider />
          <PlaySideToggle />
        </Flex>
      </Flex>
      <Surface padding="md" overflowX="auto">
        <Flex w="max" align="end" gap={3}>
          {columns.map((cols) => {
            const h = cols.reduce(
              (s, m) => s + chart.measureLens[m]! * scale,
              0,
            );
            let y0 = h + 1;
            let overlay: React.ReactNode = null;
            const spans = new Map<number, Span>();
            const colPins = pins.filter((p) => cols.includes(p.measure));
            const spotY = ({ measure, pos }: SongNoteSpot) =>
              spans.get(measure)!.bottom - pos * scale - NOTE_H / 2;
            const open = (svg: Element, at: SongNoteSpot) => {
              const y = spotY(at);
              onSpot?.(at, {
                contextElement: svg,
                getBoundingClientRect: () => {
                  const box = svg.getBoundingClientRect();
                  return new DOMRect(
                    box.left,
                    box.top + y - PIN_SIZE / 2,
                    LANE_W,
                    PIN_SIZE,
                  );
                },
              });
            };
            const pick = (ev: MouseEvent<SVGSVGElement>) => {
              const at = spotAt(
                ev.clientY - ev.currentTarget.getBoundingClientRect().top,
                spans,
                scale,
              );
              if (at) open(ev.currentTarget, at);
            };
            return (
              <Box
                key={cols[0]}
                position="relative"
                shrink={0}
                style={{ paddingRight: colPins.length > 0 ? PIN_W : 0 }}
              >
                <Box
                  asChild
                  display="block"
                  cursor={onSpot ? "pointer" : undefined}
                >
                  <svg
                    width={LANE_W + LABEL_W}
                    height={h + 2}
                    aria-hidden
                    onClick={onSpot && pick}
                  >
                    {cols.map((m) => {
                      const mh = chart.measureLens[m]! * scale;
                      const bottom = y0;
                      const top = bottom - mh;
                      y0 = top;
                      spans.set(m, { top, bottom });
                      const notes = byMeasure.get(m) ?? [];
                      const beats = Math.floor(chart.measureLens[m]! / 32);
                      if (focus && m === focusMeasure)
                        overlay = (
                          <FocusMark
                            key={focus.at}
                            note={focusNote}
                            laneOf={laneOf}
                            lx={lx}
                            top={top}
                            bottom={bottom}
                            scale={scale}
                          />
                        );
                      return (
                        <g key={m} id={`measure-${m}`}>
                          <rect
                            x={0}
                            y={top}
                            width={LANE_W}
                            height={mh}
                            className={NOTE_FILL.lane}
                          />
                          {lx
                            .filter((x) => x > 0)
                            .map((x) => (
                              <Box asChild key={x} stroke="bpim-border">
                                <line x1={x} x2={x} y1={top} y2={bottom} />
                              </Box>
                            ))}
                          {Array.from(
                            { length: Math.max(beats - 1, 0) },
                            (_, b) => (
                              <Box asChild key={b} stroke="bpim-border">
                                <line
                                  x1={0}
                                  x2={LANE_W}
                                  y1={bottom - (b + 1) * 32 * scale}
                                  y2={bottom - (b + 1) * 32 * scale}
                                  strokeDasharray="2 3"
                                  strokeWidth={0.5}
                                />
                              </Box>
                            ),
                          )}
                          <Box asChild stroke="bpim-muted">
                            <line x1={0} x2={LANE_W} y1={top} y2={top} />
                          </Box>
                          <Box
                            asChild
                            fill="bpim-muted"
                            textStyle="body"
                            numeric
                          >
                            <text x={LANE_W + 4} y={bottom - 3}>
                              {m}
                            </text>
                          </Box>
                          {(holdsByMeasure.get(m) ?? []).map(
                            ({ hold, from, to }) => {
                              const { lane: l, known: k } = holdLane(hold);
                              return (
                                <rect
                                  key={`c${hold.start.abs}-${hold.lane}`}
                                  x={lx[l]! + HOLD_INSET}
                                  y={bottom - to * scale - NOTE_H}
                                  width={LW[l]! - HOLD_INSET * 2}
                                  height={(to - from) * scale + NOTE_H}
                                  opacity={HOLD_OPACITY * (k ? 1 : 0.35)}
                                  className={noteFill(l)}
                                />
                              );
                            },
                          )}
                          {notes.map((n) => {
                            const style = markOf(n);
                            if (!style) return null;
                            const l = laneOf(n);
                            const y = bottom - n.pos * scale - NOTE_H;
                            return (
                              <rect
                                key={`h${n.index}`}
                                x={lx[l]! - 2}
                                y={y - 3}
                                width={LW[l]! + 4}
                                height={NOTE_H + 6}
                                rx={2}
                                opacity={known(n) ? undefined : 0.35}
                                {...style}
                              />
                            );
                          })}
                          {notes.map((n) => {
                            const l = laneOf(n);
                            return (
                              <rect
                                key={n.index}
                                id={`note-${n.index}`}
                                x={lx[l]! + 1}
                                y={bottom - n.pos * scale - NOTE_H}
                                width={LW[l]! - 2}
                                height={NOTE_H}
                                opacity={known(n) ? undefined : 0.35}
                                className={noteFill(l)}
                              />
                            );
                          })}
                        </g>
                      );
                    })}
                    {frames.map((f) => (
                      <Frame
                        key={`${f.slot}-${f.from}`}
                        frame={f}
                        spans={cols
                          .filter((m) => m >= f.from && m <= f.to)
                          .map((m) => spans.get(m)!)}
                      />
                    ))}
                    <TempoMarks
                      marks={tempos.filter((t) => cols.includes(t.measure))}
                      spans={spans}
                      scale={scale}
                    />
                    {overlay}
                    {colPins.map((p) => (
                      <Box
                        asChild
                        key={`p${p.measure}-${p.pos}`}
                        pointerEvents="none"
                        stroke="bpim-info"
                      >
                        <line
                          x1={0}
                          x2={LANE_W + LABEL_W}
                          y1={spotY(p)}
                          y2={spotY(p)}
                          strokeWidth={1.5}
                        />
                      </Box>
                    ))}
                    {spot && spans.has(spot.measure) && (
                      <Box asChild pointerEvents="none" stroke="bpim-primary">
                        <line
                          x1={0}
                          x2={LANE_W + LABEL_W}
                          y1={spotY(spot)}
                          y2={spotY(spot)}
                          strokeWidth={3}
                        />
                      </Box>
                    )}
                  </svg>
                </Box>
                {colPins.map((p) => (
                  <Box
                    asChild
                    key={`${p.measure}-${p.pos}`}
                    position="absolute"
                    h={6}
                    minW={6}
                    style={{
                      left: LANE_W + LABEL_W,
                      top: spotY(p) - PIN_SIZE / 2,
                    }}
                  >
                    <Badge asChild variant="info">
                      <button
                        type="button"
                        aria-label={tFormat("songDetail.spot.commentAria", {
                          spot: formatSpot(p),
                          count: p.count,
                        })}
                        onClick={(ev) =>
                          open(
                            ev.currentTarget.parentElement!.querySelector(
                              "svg",
                            )!,
                            { measure: p.measure, pos: p.pos },
                          )
                        }
                      >
                        <Box
                          as={MessageSquare}
                          h={3.5}
                          w={3.5}
                          shrink={0}
                          aria-hidden
                        />
                        {p.count > 1 && (
                          <Text textStyle="bodyStrong" numeric>
                            {p.count}
                          </Text>
                        )}
                      </button>
                    </Badge>
                  </Box>
                ))}
              </Box>
            );
          })}
        </Flex>
      </Surface>
      <Surface
        display="inline-flex"
        variant="ghost"
        interactive
        hoverTone="default"
        as="a"
        href="https://textage.cc/"
        target="_blank"
        rel="noopener noreferrer"
        align="center"
        gap={1}
        self="end"
        textStyle="body"
        tone="muted"
      >
        Powered by Textage
        <Box as={ExternalLink} h={3.5} w={3.5} aria-hidden="true" />
      </Surface>
    </Flex>
  );
}

export default memo(ChartView);

/** 小節の上端と下端（列の中の px） */
type Span = { top: number; bottom: number };

/** 列の中の高さ y にあたる、小節と小節内の位置 */
function spotAt(
  y: number,
  spans: Map<number, Span>,
  scale: number,
): SongNoteSpot | null {
  for (const [measure, { top, bottom }] of spans) {
    if (y >= top && y < bottom)
      return {
        measure,
        pos: Math.floor((bottom - y) / scale / SPOT_STEP) * SPOT_STEP,
      };
  }
  return null;
}

/** CN・BSS・MSS を小節ごとの帯に分ける。小節をまたぐものは、途中の小節では小節いっぱいに描く */
function holdPieces(chart: Chart): Map<number, HoldPiece[]> {
  const out = new Map<number, HoldPiece[]>();
  for (const hold of chart.holds ?? []) {
    for (let m = hold.start.measure; m <= hold.end.measure; m++) {
      const len = chart.measureLens[m];
      if (len === undefined) continue;
      const from = m === hold.start.measure ? hold.start.pos : 0;
      const to = m === hold.end.measure ? hold.end.pos : len;
      out.set(m, [...(out.get(m) ?? []), { hold, from, to }]);
    }
  }
  return out;
}

/** 1 列の中に入る小節を囲む枠 */
function Frame({ frame, spans }: { frame: MeasureFrame; spans: Span[] }) {
  if (spans.length === 0) return null;
  const inset = FRAME_W / 2 + frame.slot * FRAME_STEP;
  const top = spans.at(-1)!.top + inset;
  return (
    <Box asChild pointerEvents="none">
      <rect
        x={inset}
        y={top}
        width={LANE_W - inset * 2}
        height={spans[0]!.bottom - inset - top}
        fill="none"
        strokeWidth={FRAME_W}
        strokeDasharray={frame.dash}
        className={frame.className}
      />
    </Box>
  );
}

/** 列の中の BPM の変わり目。線と、変わったあとの BPM を描く */
function TempoMarks({
  marks,
  spans,
  scale,
}: {
  marks: TempoMark[];
  spans: Map<number, Span>;
  scale: number;
}) {
  // 下から順に、小節番号や前の数字と重ならない高さへ上げる
  let last = Infinity;
  return marks.map(({ measure, pos, bpm }) => {
    const { bottom } = spans.get(measure)!;
    const y = bottom - pos * scale;
    const label = Math.min(
      y - 3,
      last - TEMPO_H,
      ...(pos * scale < TEMPO_H ? [bottom - 3 - TEMPO_H] : []),
    );
    last = label;
    return (
      <Box asChild key={`${measure}-${pos}`} pointerEvents="none">
        <g>
          <Box asChild stroke="bpim-warning">
            <line
              x1={0}
              x2={LANE_W + LABEL_W}
              y1={y}
              y2={y}
              strokeWidth={1.5}
            />
          </Box>
          <Box asChild fill="bpim-warning" textStyle="bodyStrong" numeric>
            <text x={LANE_W + 2} y={label}>
              {bpm}
            </text>
          </Box>
        </g>
      </Box>
    );
  });
}

type MarkProps = {
  note: Note | undefined;
  laneOf: (note: Note) => number;
  lx: number[];
  top: number;
  bottom: number;
  scale: number;
};

/** 押した所の印。小節なら小節全体を囲み、ノーツなら横一列の帯と、ノーツを囲む太い枠を重ねる */
function FocusMark({ note, laneOf, lx, top, bottom, scale }: MarkProps) {
  if (!note) {
    return (
      <FocusPulse>
        <Box asChild fill="bpim-primary" stroke="bpim-primary">
          <rect
            x={1}
            y={top + 1}
            width={LANE_W - 2}
            height={bottom - top - 2}
            strokeWidth={3}
            fillOpacity={0.2}
          />
        </Box>
      </FocusPulse>
    );
  }
  const l = laneOf(note);
  const y = bottom - note.pos * scale - NOTE_H;
  return (
    <FocusPulse>
      <Box asChild fill="bpim-primary" stroke="bpim-primary">
        <rect
          x={0}
          y={y - 5}
          width={LANE_W}
          height={NOTE_H + 10}
          strokeWidth={1.5}
          fillOpacity={0.3}
        />
      </Box>
      <Box asChild stroke="bpim-primary">
        <rect
          x={lx[l]! - 5}
          y={y - 6}
          width={LW[l]! + 10}
          height={NOTE_H + 12}
          rx={3}
          fill="none"
          strokeWidth={4}
        />
      </Box>
      <Box asChild stroke="bpim-text">
        <rect
          x={lx[l]! - 4}
          y={y - 5}
          width={LW[l]! + 8}
          height={NOTE_H + 10}
          rx={2}
          fill="none"
          strokeWidth={2}
        />
      </Box>
    </FocusPulse>
  );
}
