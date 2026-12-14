import { useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useDeltaFormat } from "@/hooks/videoAnalysis/useDeltaFormat";
import type { JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Judge } from "@/types/videoAnalysis/domain";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import {
  JUDGE_FILL,
  JUDGE_TEXT_COLOR,
  TIMING_TEXT_COLOR,
} from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";
import TimelineLegend from "./TimelineLegend";
import TimingEstimateInfo from "./TimingEstimateInfo";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

/** 縦軸の端（ms）。書き出す動画の履歴と同じく、GOOD の窓より狭くして外は端に寄せる */
const RANGE_MS = 60;
const PG_MS = 1000 / 60;
const GR_MS = 2000 / 60;
/** 平均の線を引く幅（書き出す動画の履歴と同じ、直近 50 ノーツ） */
const WINDOW = 50;
/** 小節のグラフで下から積む順（失点の大きいものを下に） */
const LOSS_ORDER: Judge[] = ["poor", "bd", "gd", "gr"];
const VIEW_W = 1000;
const TIMING_H = 140;
const MEASURE_H = 90;
/** 指の位置からこの距離（px）までのノーツを、ツールチップの対象にする */
const PICK_PX = 14;
const JUDGE_NAME: Record<Judge, string> = {
  pg: "PGREAT",
  gr: "GREAT",
  gd: "GOOD",
  bd: "BAD",
  poor: "POOR",
};

type Part = "all" | "scratch" | "keys";
type Hit = { note: Note; j: JudgedNote; x: number; y: number };
type Tip =
  { kind: "note"; hit: Hit; top: number } | { kind: "measure"; i: number };
type Props = {
  chart: Chart;
  judged: Map<number, JudgedNote>;
  /** 点を押したとき（ノーツ番号） */
  onNote: (index: number) => void;
  /** 棒を押したとき（小節番号） */
  onMeasure: (measure: number) => void;
};

const yOf = (ms: number) =>
  TIMING_H / 2 +
  (Math.max(-RANGE_MS, Math.min(RANGE_MS, ms)) / RANGE_MS) * (TIMING_H / 2 - 4);

/** グラフの上に重ねる小さな説明。left は横の位置（%）、端では内側に寄せる */
function Tooltip({
  left,
  top,
  below,
  children,
}: {
  left: number;
  top: number;
  below: boolean;
  children: ReactNode;
}) {
  return (
    <Stack
      position="absolute"
      pointerEvents="none"
      zIndex="10"
      maxWidth="60"
      shadow="lg"
      width="max"
      textSize="xs"
      style={{
        left: `clamp(4.5rem, ${left}%, calc(100% - 4.5rem))`,
        top,
        transform: `translate(-50%, ${below ? "14px" : "calc(-100% - 14px)"})`,
      }}
      gap="micro"
      radius="lg"
      border="default"
      surface="overlay"
      paddingX="comfortable"
      paddingY="sm"
    >
      {children}
    </Stack>
  );
}

/**
 * 判定の推移。上は 1 ノーツずつのずれ（上が FAST、下が SLOW）と直近 50 ノーツの平均、
 * 下は小節ごとのノーツ数（灰色の棒）と、その中で失点したノーツ（判定の色で下から積む）。横軸は 2 つで共通
 */
export default function JudgeTimeline({
  chart,
  judged,
  onNote,
  onMeasure,
}: Props) {
  const { t, tFormat } = useTranslation();
  const [part, setPart] = useState<Part>("all");
  const [tip, setTip] = useState<Tip | null>(null);

  const measures = useMemo(
    () =>
      Object.keys(chart.measureLens)
        .map(Number)
        .filter((m) => m >= 1)
        .sort((a, b) => a - b),
    [chart],
  );
  const slot = useMemo(
    () => new Map(measures.map((m, i) => [m, i])),
    [measures],
  );

  const hits = useMemo<Hit[]>(() => {
    const xOf = (n: Note) =>
      (((slot.get(n.measure) ?? 0) +
        n.pos / (chart.measureLens[n.measure] ?? 128)) /
        measures.length) *
      VIEW_W;
    return chart.notes
      .filter((n) =>
        part === "all"
          ? true
          : part === "scratch"
            ? n.lane === 0
            : n.lane !== 0,
      )
      .flatMap((note) => {
        const j = judged.get(note.index);
        return j && j.judge !== "poor"
          ? [{ note, j, x: xOf(note), y: yOf(j.deltaMs) }]
          : [];
      });
  }, [chart, judged, part, slot, measures]);

  const avgPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0, sum = 0; i < hits.length; i++) {
      sum +=
        hits[i]!.j.deltaMs - (i >= WINDOW ? hits[i - WINDOW]!.j.deltaMs : 0);
      if (i >= 9)
        pts.push(
          `${pts.length ? "L" : "M"}${hits[i]!.x.toFixed(1)} ${yOf(sum / Math.min(i + 1, WINDOW)).toFixed(1)}`,
        );
    }
    return pts.join("");
  }, [hits]);

  const bars = useMemo(() => {
    const byMeasure = Map.groupBy(chart.notes, (n) => n.measure);
    return measures.map((m) => {
      const notes = byMeasure.get(m) ?? [];
      const loss = Object.fromEntries(LOSS_ORDER.map((k) => [k, 0])) as Record<
        Judge,
        number
      >;
      for (const n of notes) {
        const j = judged.get(n.index);
        if (j && j.judge !== "pg") loss[j.judge]++;
      }
      return { m, notes: notes.length, loss };
    });
  }, [chart, judged, measures]);
  const maxNotes = Math.max(1, ...bars.map((b) => b.notes));
  const bw = VIEW_W / Math.max(1, measures.length);
  const ticks = measures.filter((m, i) => i === 0 || m % 8 === 0);

  // 指の位置にいちばん近いノーツを探す（グラフは横に引き伸ばしているので、実際の px で比べる）
  const nearest = (
    e: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>,
  ) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    let best: Hit | null = null;
    let bestD = PICK_PX * PICK_PX;
    for (const h of hits) {
      const dx = (h.x / VIEW_W) * r.width - px;
      const dy = (h.y / TIMING_H) * r.height - py;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    return best ? { hit: best, top: (best.y / TIMING_H) * r.height } : null;
  };
  const pickNote = (e: React.PointerEvent<SVGSVGElement>) => {
    const n = nearest(e);
    setTip(n && { kind: "note", ...n });
  };
  const clickNote = (e: React.MouseEvent<SVGSVGElement>) => {
    const n = nearest(e);
    if (n) onNote(n.hit.note.index);
  };

  const delta = useDeltaFormat();
  const laneName = (l: number) =>
    l === 0
      ? t("videoAnalysis.lane.scratch")
      : tFormat("videoAnalysis.lane.key", { n: l });
  const parts: [Part, string][] = [
    ["all", t("videoAnalysis.timeline.all")],
    ["scratch", t("videoAnalysis.lane.scratch")],
    ["keys", t("videoAnalysis.timeline.keys")],
  ];
  const noteTip = tip?.kind === "note" ? tip : null;
  const barTip = tip?.kind === "measure" ? bars[tip.i] : null;

  return (
    <Stack asChild gap="xl">
      <section aria-labelledby="va-timeline">
        <Inline gap="lg" wrap align="center" justify="between">
          <Text
            id="va-timeline"
            variant="inherit"
            as="h3"
            size="base"
            weight="bold"
          >
            {t("videoAnalysis.timeline.title")}
          </Text>
          <Inline gap="md" wrap align="center">
            <TimingEstimateInfo />
            <TimelineLegend />
            <Inline asChild inline align="stretch">
              <div
                className="rounded-lg border border-bpim-border p-0.5"
                role="group"
                aria-label={t("videoAnalysis.timeline.part")}
              >
                {parts.map(([k, label]) => (
                  <Button
                    variant="unstyled"
                    key={k}
                    type="button"
                    aria-pressed={part === k}
                    onClick={() => setPart(k)}
                    height={"7"}
                    radius={"md"}
                    paddingX={"lg"}
                    textSize={"xs"}
                    textWeight={"medium"}
                    transition={"colors"}
                    focusOutline={"primary"}
                    focusOutlineOffset={1}
                    surface={part === k ? "raised" : undefined}
                    foreground={
                      !(part === k) ? "muted" : part === k ? "text" : undefined
                    }
                    hoverForeground={!(part === k) ? "text" : undefined}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </Inline>
          </Inline>
        </Inline>

        <Grid templateColumns="judge-timeline" gapX="md" gapY="xs">
          <Stack asChild justify="between" paddingY="xs">
            <Text as="div" variant="field-hint" align="right">
              <span>FAST</span>
              <span>±0</span>
              <span>SLOW</span>
            </Text>
          </Stack>
          <div className="relative">
            <svg
              viewBox={`0 0 ${VIEW_W} ${TIMING_H}`}
              preserveAspectRatio="none"
              className={cn(
                "block h-36 w-full rounded-md bg-bpim-surface",
                noteTip && "cursor-pointer",
              )}
              role="img"
              aria-label={t("videoAnalysis.timeline.timingLabel")}
              onPointerMove={pickNote}
              onPointerLeave={() => setTip(null)}
              onClick={clickNote}
            >
              <rect
                x="0"
                y={yOf(-GR_MS)}
                width={VIEW_W}
                height={yOf(GR_MS) - yOf(-GR_MS)}
                className="fill-bpim-surface-2"
              />
              <rect
                x="0"
                y={yOf(-PG_MS)}
                width={VIEW_W}
                height={yOf(PG_MS) - yOf(-PG_MS)}
                className="fill-bpim-border"
                opacity={0.5}
              />
              <line
                x1="0"
                x2={VIEW_W}
                y1={yOf(0)}
                y2={yOf(0)}
                className="stroke-bpim-muted"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              {hits.map(({ note, j, x, y }) => (
                <rect
                  key={note.index}
                  x={x - 1}
                  y={y - 1.5}
                  width="2"
                  height="3"
                  className={JUDGE_FILL[j.judge]}
                  opacity={j.judge === "pg" ? 0.35 : 0.95}
                />
              ))}
              {avgPath && (
                <path
                  d={avgPath}
                  fill="none"
                  className="stroke-bpim-text"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              )}
              {noteTip && (
                <rect
                  x={noteTip.hit.x - 4}
                  y={noteTip.hit.y - 6}
                  width="8"
                  height="12"
                  fill="none"
                  strokeWidth="1.5"
                  className="stroke-bpim-text"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>
            {noteTip && (
              <Tooltip
                left={(noteTip.hit.x / VIEW_W) * 100}
                top={noteTip.top}
                below={noteTip.top < 64}
              >
                <Inline asChild gap="md">
                  <Text variant="inherit" weight="bold">
                    <Text
                      as="span"
                      variant="inherit"
                      color={JUDGE_TEXT_COLOR[noteTip.hit.j.judge]}
                    >
                      {JUDGE_NAME[noteTip.hit.j.judge]}
                    </Text>
                    {(noteTip.hit.j.timing === "fast" ||
                      noteTip.hit.j.timing === "slow") && (
                      <Text
                        as="span"
                        variant="inherit"
                        color={TIMING_TEXT_COLOR[noteTip.hit.j.timing]}
                      >
                        {noteTip.hit.j.timing.toUpperCase()}
                      </Text>
                    )}
                    <Text variant="inherit" family="mono" tabular>
                      {delta(noteTip.hit.j.judge, noteTip.hit.j.deltaMs)}
                    </Text>
                  </Text>
                </Inline>
                <Inline asChild gap="md">
                  <Text variant="inherit" color="muted">
                    <span>
                      {tFormat("videoAnalysis.timeline.measure", {
                        n: noteTip.hit.note.measure,
                      })}
                    </span>
                    <span>{laneName(noteTip.hit.note.lane)}</span>
                  </Text>
                </Inline>
              </Tooltip>
            )}
          </div>

          <Stack asChild justify="end">
            <Text
              className="pb-0.5"
              as="div"
              variant="field-hint"
              align="right"
            >
              {t("videoAnalysis.timeline.notes")}
            </Text>
          </Stack>
          <div className="relative">
            <svg
              viewBox={`0 0 ${VIEW_W} ${MEASURE_H}`}
              preserveAspectRatio="none"
              className="block h-24 w-full cursor-pointer"
              role="img"
              aria-label={t("videoAnalysis.timeline.measureLabel")}
              onPointerLeave={() => setTip(null)}
            >
              {bars.map((b, i) => {
                const x = i * bw + bw * 0.12;
                const w = bw * 0.76;
                const unit = (MEASURE_H - 2) / maxNotes;
                let y = MEASURE_H;
                return (
                  <g
                    key={b.m}
                    onPointerEnter={() => setTip({ kind: "measure", i })}
                    onClick={() => onMeasure(b.m)}
                  >
                    <rect
                      x={i * bw}
                      y="0"
                      width={bw}
                      height={MEASURE_H}
                      fill="transparent"
                    />
                    <rect
                      x={x}
                      y={MEASURE_H - b.notes * unit}
                      width={w}
                      height={b.notes * unit}
                      className={
                        tip?.kind === "measure" && tip.i === i
                          ? "fill-bpim-muted"
                          : "fill-bpim-border"
                      }
                    />
                    {LOSS_ORDER.map((k) => {
                      const n = b.loss[k];
                      if (!n) return null;
                      const h = Math.max(n * unit, 2);
                      y -= h;
                      return (
                        <rect
                          key={k}
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          className={JUDGE_FILL[k]}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </svg>
            {barTip && tip?.kind === "measure" && (
              <Tooltip
                left={((tip.i + 0.5) / measures.length) * 100}
                top={0}
                below={false}
              >
                <Inline asChild gap="md">
                  <Text variant="inherit" weight="bold">
                    <span>
                      {tFormat("videoAnalysis.timeline.measure", {
                        n: barTip.m,
                      })}
                    </span>
                    <Text
                      variant="inherit"
                      weight="normal"
                      color="muted"
                      family="mono"
                      tabular
                    >
                      {tFormat("videoAnalysis.song.notes", { n: barTip.notes })}
                    </Text>
                  </Text>
                </Inline>
                {LOSS_ORDER.some((k) => barTip.loss[k]) ? (
                  <Inline asChild gap="none" wrap gapX="comfortable">
                    <span>
                      {[...LOSS_ORDER].reverse().map((k) =>
                        barTip.loss[k] ? (
                          <Text
                            key={k}
                            as="span"
                            variant="inherit"
                            color={JUDGE_TEXT_COLOR[k]}
                          >
                            {k === "poor"
                              ? t("videoAnalysis.summary.missPoor")
                              : JUDGE_NAME[k]}{" "}
                            <Text variant="inherit" family="mono" tabular>
                              {barTip.loss[k]}
                            </Text>
                          </Text>
                        ) : null,
                      )}
                    </span>
                  </Inline>
                ) : (
                  <Text variant="inherit" color="muted">
                    {t("videoAnalysis.timeline.noLoss")}
                  </Text>
                )}
              </Tooltip>
            )}
          </div>

          <span aria-hidden />
          <Text
            className="relative h-4"
            aria-hidden
            as="div"
            variant="field-hint"
            family="mono"
          >
            {ticks.map((m) => (
              <Text
                variant="inherit"
                as="span"
                key={m}
                className="absolute -translate-x-1/2"
                style={{
                  left: `${(((slot.get(m) ?? 0) + 0.5) / measures.length) * 100}%`,
                }}
              >
                {m}
              </Text>
            ))}
          </Text>
        </Grid>
      </section>
    </Stack>
  );
}
