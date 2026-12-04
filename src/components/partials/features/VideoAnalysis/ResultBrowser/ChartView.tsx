import { useMemo } from "react";
import type { JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import { NOTE_FILL } from "@/constants/theme/judgeColors";
import { markStyle, noteFill } from "./markStyle";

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
  /** 流れてきたレーンが分かっているか。分からないノーツは、推定のレーンに薄く描く */
  known: (note: Note) => boolean;
  visible: (j: JudgedNote) => boolean;
  focus: ChartFocus | null;
};

/** 目立たせる所。at は押した時刻で、同じ所をもう一度押しても点滅をやり直す */
export type ChartFocus = { kind: "note" | "measure"; id: number; at: number };

/** textage 風の譜面（下から上へ 4 小節ずつの列）。判定の色で塗り、FAST/SLOW は枠の色で示す */
export default function ChartView({ chart, judged, laneOf, known, visible, focus }: Props) {
  const columns = useMemo(() => {
    const ms = Object.keys(chart.measureLens).map(Number).filter((m) => m >= 1).sort((a, b) => a - b);
    const cols: number[][] = [];
    for (let i = 0; i < ms.length; i += PER_COL) cols.push(ms.slice(i, i + PER_COL));
    return cols;
  }, [chart]);
  const byMeasure = useMemo(() => Map.groupBy(chart.notes, (n) => n.measure), [chart]);
  const focusNote = focus?.kind === "note" ? chart.notes.find((n) => n.index === focus.id) : undefined;
  const focusMeasure = focus?.kind === "measure" ? focus.id : focusNote?.measure;

  return (
    <div className="overflow-x-auto rounded-lg border border-bpim-border bg-bpim-surface p-3">
      <div className="flex w-max items-end gap-3.5">
        {columns.map((cols) => {
          const h = cols.reduce((s, m) => s + chart.measureLens[m]! * SCALE, 0);
          let y0 = h + 1;
          let overlay: React.ReactNode = null;
          return (
            <svg key={cols[0]} width={LANE_W + LABEL_W} height={h + 2} className="block" aria-hidden>
              {cols.map((m) => {
                const mh = chart.measureLens[m]! * SCALE;
                const bottom = y0;
                const top = bottom - mh;
                y0 = top;
                const notes = byMeasure.get(m) ?? [];
                const beats = Math.floor(chart.measureLens[m]! / 32);
                if (focus && m === focusMeasure) overlay = <FocusMark key={focus.at} note={focusNote} laneOf={laneOf} top={top} bottom={bottom} />;
                return (
                  <g key={m} id={`measure-${m}`}>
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
                      const j = judged.get(n.index);
                      if (!j || !visible(j)) return null;
                      const l = laneOf(n);
                      const y = bottom - n.pos * SCALE - NOTE_H;
                      const style = markStyle({ judge: j.judge, timing: j.timing, ambiguous: j.group.length > 0 });
                      return (
                        <rect
                          key={`h${n.index}`}
                          x={LX[l]! - 2}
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
                      return <rect key={n.index} id={`note-${n.index}`} x={LX[l]! + 1} y={bottom - n.pos * SCALE - NOTE_H} width={LW[l]! - 2} height={NOTE_H} opacity={known(n) ? undefined : 0.35} className={noteFill(l)} />;
                    })}
                  </g>
                );
              })}
              {overlay}
            </svg>
          );
        })}
      </div>
    </div>
  );
}

type MarkProps = { note: Note | undefined; laneOf: (note: Note) => number; top: number; bottom: number };

/** 押した所の印。小節なら小節全体を囲み、ノーツなら横一列の帯と、ノーツを囲む太い枠を重ねる */
function FocusMark({ note, laneOf, top, bottom }: MarkProps) {
  if (!note) {
    return <rect x={1} y={top + 1} width={LANE_W - 2} height={bottom - top - 2} strokeWidth={3} fillOpacity={0.2} className="va-focus fill-bpim-primary stroke-bpim-primary" />;
  }
  const l = laneOf(note);
  const y = bottom - note.pos * SCALE - NOTE_H;
  return (
    <g className="va-focus">
      <rect x={0} y={y - 5} width={LANE_W} height={NOTE_H + 10} strokeWidth={1.5} fillOpacity={0.3} className="fill-bpim-primary stroke-bpim-primary" />
      <rect x={LX[l]! - 5} y={y - 6} width={LW[l]! + 10} height={NOTE_H + 12} rx={3} fill="none" strokeWidth={4} className="stroke-bpim-primary" />
      <rect x={LX[l]! - 4} y={y - 5} width={LW[l]! + 8} height={NOTE_H + 10} rx={2} fill="none" strokeWidth={2} className="stroke-bpim-text" />
    </g>
  );
}