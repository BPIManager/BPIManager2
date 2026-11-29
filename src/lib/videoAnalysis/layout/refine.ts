import labelsJson from "@/constants/videoAnalysis/panelLabels.json";
import type { PanelVariantId } from "@/types/videoAnalysis/layout";
import type { GrayImage } from "@/types/videoAnalysis/video";

type Labels = { x: number; y: number; w: number; h: number; data: Uint8Array };

/** 判定表の並びごとの、左の文字（PG: GR: …）の見本。判定表の中の位置と大きさ（基準の座標） */
const LABELS: Record<string, Labels> = Object.fromEntries(
  Object.entries(labelsJson as Record<string, { x: number; y: number; w: number; h: number; gray: string }>).map(([id, j]) => [
    id,
    { ...j, data: Uint8Array.from(atob(j.gray), (c) => c.charCodeAt(0)) },
  ]),
);

/** 探す範囲（基準の px） */
export const NUDGE_RANGE = 10;

/**
 * 判定表の位置を画素単位で合わせる。OCR で求めた位置は数 px ずれうるが、数字の切り出しは 1px のずれで崩れるため
 * @param area 判定表のまわりを基準の縮尺で切り出したもの（判定表の左上から NUDGE_RANGE だけ外側を含む）
 * @returns 判定表の左上に足すずれと、見本との差（画素あたり。小さいほど一致）
 */
export function findPanelNudge(area: GrayImage, variant: PanelVariantId): { x: number; y: number; error: number } {
  const L = LABELS[variant];
  let best = { x: 0, y: 0, error: Infinity };
  if (!L) return best;
  for (let dy = -NUDGE_RANGE; dy <= NUDGE_RANGE; dy++)
    for (let dx = -NUDGE_RANGE; dx <= NUDGE_RANGE; dx++) {
      const ox = NUDGE_RANGE + L.x + dx;
      const oy = NUDGE_RANGE + L.y + dy;
      if (ox < 0 || oy < 0 || ox + L.w > area.width || oy + L.h > area.height) continue;
      let e = 0;
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) e += Math.abs(area.data[(oy + y) * area.width + ox + x]! - L.data[y * L.w + x]!);
      e /= L.w * L.h;
      if (e < best.error) best = { x: dx, y: dy, error: e };
    }
  return best;
}
