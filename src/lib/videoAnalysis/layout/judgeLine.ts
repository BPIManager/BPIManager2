import type { LayoutTransform, Profile } from "@/types/videoAnalysis/layout";
import { MOTION_H, MOTION_W } from "./bga";
import type { Rect } from "@/types/videoAnalysis/video";

/** 判定ラインを探す縦の範囲（基準の座標）。鍵盤より上で、下端の赤いゲージを含めない */
const SEARCH_TOP = 100;
const SEARCH_BOTTOM = 720;
/** 赤い画素がレーン幅のこの割合以上の行を、判定ラインの候補にする（エフェクトで一部が隠れることがある） */
const MIN_FILL = 0.25;

/** 判定ラインを探す範囲（基準の座標）。レーンの左端から右端まで */
export function judgeLineArea(p: Profile): Rect {
  const xs = p.lanes.flat();
  const x0 = Math.min(...xs);
  return { x: x0, y: SEARCH_TOP, w: Math.max(...xs) - x0 + 1, h: SEARCH_BOTTOM - SEARCH_TOP };
}

/**
 * 判定ラインの高さ（基準の座標）を、赤い横線の位置から求める。LIFT（判定ラインを上げるオプション）の高さは
 * プレイヤーが自由に変えられるので、配置の既定値ではなく動画ごとに測る。
 * 曲の途中の数フレームそれぞれで、赤い画素がいちばん多い行を取り、その中央値を使う（見つからなければ null）
 * @param frames judgeLineArea を基準の縮尺で切り出した RGBA
 */
export function findJudgeLine(frames: ImageData[]): number | null {
  const found: number[] = [];
  for (const f of frames) {
    let best = -1;
    let bestFill = MIN_FILL;
    for (let y = 0; y < f.height; y++) {
      let n = 0;
      for (let x = 0; x < f.width; x++) {
        const i = (y * f.width + x) * 4;
        if (f.data[i]! > 150 && f.data[i + 1]! < 90 && f.data[i + 2]! < 90) n++;
      }
      if (n / f.width > bestFill) {
        bestFill = n / f.width;
        best = y;
      }
    }
    if (best >= 0) found.push(SEARCH_TOP + best);
  }
  if (!found.length) return null;
  found.sort((a, b) => a - b);
  return found[found.length >> 1]!;
}

/**
 * ノーツが見え始める高さ（レーンカバー SUD+ の下端。基準の座標）。SUD+ の高さもプレイヤーが自由に変えられるので、
 * プレー中の動きの大きさ（MotionMap）で、レーンの上から見て初めてよく動く行を探す。
 * 曲の途中で SUD+ を動かすとカバーの所も少し揺れるので、レーンの行の揺れの半分を超えた所をカバーの下端とする。
 * レーンの行の揺れは上位 1/4 の値で測る（中央値では、カバーが範囲の半分を超えるとカバーの揺れになる）。
 * カバーの絵柄が動くスキンでは見分けられず、上端（0）になる
 * @param std MotionMap.std() の結果
 */
export function findLaneTop(std: Float32Array, p: Profile, t: LayoutTransform, videoW: number, videoH: number, judgeY: number): number {
  const area = judgeLineArea(p);
  const sx = MOTION_W / videoW;
  const sy = MOTION_H / videoH;
  const c0 = Math.max(0, Math.floor((area.x * t.s + t.dx) * sx));
  const c1 = Math.min(MOTION_W - 1, Math.ceil(((area.x + area.w) * t.s + t.dx) * sx));
  const last = Math.min(MOTION_H - 1, Math.floor((judgeY * t.s + t.dy) * sy));
  const rows: number[] = [];
  for (let r = 0; r <= last; r++) {
    let sum = 0;
    for (let c = c0; c <= c1; c++) sum += std[r * MOTION_W + c]!;
    rows.push(sum / (c1 - c0 + 1));
  }
  const sorted = [...rows].sort((a, b) => a - b);
  const lane = sorted[Math.floor(sorted.length * 0.75)] ?? 0;
  const r = rows.findIndex((v) => v > lane / 2);
  return r <= 0 ? 0 : Math.max(0, (r / sy - t.dy) / t.s);
}
