import { useMemo } from "react";
import type { JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import { cn } from "@/lib/utils";
import { JUDGE_FILL, NOTE_FILL, TIMING_STROKE } from "@/constants/theme/judgeColors";

/** レーンの幅（皿・白鍵・黒鍵）。textage と同じ並び */
const LW = [22, 14, 12, 14, 12, 14, 12, 14];
const LX = LW.map((_, i) => LW.slice(0, i).reduce((a, b) => a + b, 0));
const LANE_W = LX[7]! + LW[7]!;
const SCALE = 1.4;
const NOTE_H = 4;
const PER_COL = 4;
const LABEL_W = 24;

type Props = {
  chart: Chart;
  judged: Map<number, JudgedNote>;
  /** ノーツ → 表示するレーン */
  laneOf: (note: Note) => number;
  visible: (j: JudgedNote) => boolean;
  focused: number | null;
};

const noteFill = (lane: number) => (lane === 0 ? NOTE_FILL.scratch : lane % 2 ? NOTE_FILL.white : NOTE_FILL.blue);

/** textage 風の譜面（下から上へ 4 小節ずつの列）。判定の色で塗り、FAST/SLOW は枠の色で示す */
export default function ChartView({ chart, judged, laneOf, visible, focused }: Props) {
  const columns = useMemo(() => {
    const ms = Object.keys(chart.measureLens).map(Number).filter((m) => m >= 1).sort((a, b) => a - b);
    const cols: number[][] = [];
    for (let i = 0; i < ms.length; i += PER_COL) cols.push(ms.slice(i, i + PER_COL));
    return cols;
  }, [chart]);
  const byMeasure = useMemo(() => Map.groupBy(chart.notes, (n) => n.measure), [chart]);

  return (
    <div className="overflow-x-auto rounded-lg border border-bpim-border bg-bpim-surface p-3">
      <div className="flex w-max items-end gap-3.5">
        {columns.map((cols) => {
          const h = cols.reduce((s, m) => s + chart.measureLens[m]! * SCALE, 0);
          let y0 = h + 1;
          return (
            <svg key={cols[0]} width={LANE_W + LABEL_W} height={h + 2} className="block" aria-hidden>
              {cols.map((m) => {
                const mh = chart.measureLens[m]! * SCALE;
                const bottom = y0;
                const top = bottom - mh;
                y0 = top;
                const notes = byMeasure.get(m) ?? [];
                const beats = Math.floor(chart.measureLens[m]! / 32);
                return (
                  <g key={m}>
                    <rect x={0} y={top} width={LANE_W} height={mh} className={NOTE_FILL.lane} />
                    {LX.slice(1).map((x) => (
                      <line key={x} x1={x} x2={x} y1={top} y2={bottom} className="stroke-bpim-border" />
                    ))}
                    {Array.from({ length: Math.max(beats - 1, 0) }, (_, b) => (
                      <line key={b} x1={0} x2={LANE_W} y1={bottom - (b + 1) * 32 * SCALE} y2={bottom - (b + 1) * 32 * SCALE} className="stroke-bpim-border" strokeDasharray="2 3" strokeWidth={0.5} />
                    ))}
                    <line x1={0} x2={LANE_W} y1={top} y2={top} className="stroke-bpim-muted" />
                    <text x={LANE_W + 4} y={bottom - 3} className="fill-bpim-muted font-mono text-[11px]">
                      {m}
                    </text>
                    {notes.map((n) => {
                      const j = judged.get(n.index)!;
                      if (!visible(j)) return null;
                      const l = laneOf(n);
                      const y = bottom - n.pos * SCALE - NOTE_H;
                      const timed = j.timing === "fast" || j.timing === "slow";
                      return (
                        <rect
                          key={`h${n.index}`}
                          id={`note-${n.index}`}
                          x={LX[l]! - 2}
                          y={y - 3}
                          width={LW[l]! + 4}
                          height={NOTE_H + 6}
                          rx={2}
                          className={cn(JUDGE_FILL[j.judge], j.timing && TIMING_STROKE[j.timing], focused === n.index && "motion-safe:animate-pulse")}
                          fillOpacity={j.group.length ? 0.35 : 0.9}
                          strokeWidth={timed ? 2 : j.timing ? 1 : 0}
                          strokeDasharray={j.group.length || j.timing === "?" ? "2 2" : undefined}
                        >
                          <title>{`#${n.index}`}</title>
                        </rect>
                      );
                    })}
                    {notes.map((n) => {
                      const l = laneOf(n);
                      return <rect key={n.index} x={LX[l]! + 1} y={bottom - n.pos * SCALE - NOTE_H} width={LW[l]! - 2} height={NOTE_H} className={noteFill(l)} />;
                    })}
                  </g>
                );
              })}
            </svg>
          );
        })}
      </div>
    </div>
  );
}
