import { memo } from "react";
import type { ElementId } from "@bpim/chart-detect";
import {
  ELEMENT_PATTERNS,
  PATTERN_LENGTH,
  type PatternNote,
} from "@/constants/iidx/elementPatterns";
import { NOTE_FILL, noteFill } from "@/constants/theme/judgeColors";
import Box from "@/components/ui/complex/layout/box/box";

/** レーンの幅（皿と 7 鍵）。譜面の表示と同じ比 */
const LW = [22, 14, 12, 14, 12, 14, 12, 14];
const LX = LW.map((_, i) => LW.slice(0, i).reduce((a, b) => a + b, 0));
const WIDTH = LX[7] + LW[7];
const HEIGHT = 126;
/** 16 分 1 つの高さ。globals.css の element-flow が動かす距離は、これの PATTERN_LENGTH 倍 */
const STEP = 11;
const NOTE_H = 6;
const LINE_H = 4;

function PatternNotes({
  notes,
  offset,
}: {
  notes: PatternNote[];
  offset: number;
}) {
  const y = (at: number) => HEIGHT - LINE_H - (at + offset) * STEP - NOTE_H;
  return notes.flatMap(({ at, lanes, to }) =>
    lanes.map((l) => (
      <g key={`${at}-${l}`} className={noteFill(l)}>
        {to !== undefined && (
          <rect
            x={LX[l] + 3}
            y={y(to)}
            width={LW[l] - 6}
            height={(to - at) * STEP + NOTE_H}
            opacity={0.5}
          />
        )}
        {to !== undefined && (
          <rect x={LX[l] + 1} y={y(to)} width={LW[l] - 2} height={NOTE_H} />
        )}
        <rect x={LX[l] + 1} y={y(at)} width={LW[l] - 2} height={NOTE_H} />
      </g>
    )),
  );
}

/** 要素を代表する短い譜面。マウスを乗せると流れる（`element-preview-host` の中に置けば、その全体に乗せたときに流れる） */
function ElementPreview({
  element,
  className,
}: {
  element: ElementId;
  className?: string;
}) {
  const notes = ELEMENT_PATTERNS[element];
  if (!notes) return null;
  return (
    <Box
      asChild
      fx="element-preview"
      display="block"
      h={16}
      shrink={0}
      rounded="md"
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={className} aria-hidden>
        <rect width={WIDTH} height={HEIGHT} className={NOTE_FILL.lane} />
        {LX.slice(1).map((x) => (
          <Box asChild key={x} stroke="slate-800">
            <line x1={x} x2={x} y1={0} y2={HEIGHT} />
          </Box>
        ))}
        <Box
          asChild
          fx={element === "soflan" ? "element-flow-soflan" : "element-flow"}
        >
          <g>
            <PatternNotes notes={notes} offset={0} />
            <PatternNotes notes={notes} offset={PATTERN_LENGTH} />
          </g>
        </Box>
        <Box asChild fill="red-600">
          <rect y={HEIGHT - LINE_H} width={WIDTH} height={LINE_H} />
        </Box>
      </svg>
    </Box>
  );
}

export default memo(ElementPreview);
