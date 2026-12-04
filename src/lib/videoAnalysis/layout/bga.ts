import type { LayoutTransform } from "@/types/videoAnalysis/layout";
import type { Rect } from "@/types/videoAnalysis/video";

/** 動きの大きさを測る縮小画像の大きさ */
export const MOTION_W = 192;
export const MOTION_H = 108;

/** フレームごとの明るさの和と二乗和を貯め、画素ごとの揺れ（標準偏差）を出す */
export class MotionMap {
  private sum = new Float64Array(MOTION_W * MOTION_H);
  private sq = new Float64Array(MOTION_W * MOTION_H);
  private n = 0;

  add(rgba: Uint8ClampedArray) {
    for (let i = 0, p = 0; i < this.sum.length; i++, p += 4) {
      const v = (rgba[p]! * 299 + rgba[p + 1]! * 587 + rgba[p + 2]! * 114) / 1000;
      this.sum[i]! += v;
      this.sq[i]! += v * v;
    }
    this.n++;
  }

  /** 明るさ（MOTION_W × MOTION_H のグレースケール）で足す。フレームを明るさのまま読めるときに使う */
  addGray(gray: Uint8Array) {
    for (let i = 0; i < this.sum.length; i++) {
      const v = gray[i]!;
      this.sum[i]! += v;
      this.sq[i]! += v * v;
    }
    this.n++;
  }

  std(): Float32Array {
    const out = new Float32Array(this.sum.length);
    if (this.n < 2) return out;
    for (let i = 0; i < out.length; i++) {
      const m = this.sum[i]! / this.n;
      out[i] = Math.sqrt(Math.max(this.sq[i]! / this.n - m * m, 0));
    }
    return out;
  }
}

/**
 * 曲の動画（BGA）の枠を探す。グラフ欄や手元の映像も動くうえ、場所はプレイヤーの設定で変わるので、位置ではなく形で選ぶ:
 * よく動く大きな塊のうち、レーン・判定表と重ならず、動画らしい縦横比（横長すぎない）のもので、いちばん大きいもの。
 * 枠と枠の境目（動かない線）で塊が分かれるよう、少し削ってから塊に分ける
 * @param std MotionMap.std() の結果
 * @param t 基準の座標 → 動画の画素 の変換
 * @param exclude 基準の座標で、BGA ではない所（レーン・判定表）
 * @returns 基準の座標での枠
 */
export function findBga(std: Float32Array, t: LayoutTransform, videoW: number, videoH: number, exclude: Rect[]): Rect | null {
  const W = MOTION_W;
  const H = MOTION_H;
  const on = new Uint8Array(W * H);
  for (let i = 0; i < on.length; i++) on[i] = std[i]! > 18 ? 1 : 0;
  // 削る（上下左右がすべて動いている画素だけ残す）
  const core = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      core[i] = on[i] && on[i - 1] && on[i + 1] && on[i - W] && on[i + W] ? 1 : 0;
    }
  const label = new Int32Array(W * H).fill(-1);
  const blobs: { x0: number; y0: number; x1: number; y1: number; area: number }[] = [];
  for (let start = 0; start < core.length; start++) {
    if (!core[start] || label[start]! >= 0) continue;
    const b = { x0: W, y0: H, x1: 0, y1: 0, area: 0 };
    const stack = [start];
    label[start] = blobs.length;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % W;
      const y = (i / W) | 0;
      b.area++;
      b.x0 = Math.min(b.x0, x);
      b.x1 = Math.max(b.x1, x);
      b.y0 = Math.min(b.y0, y);
      b.y1 = Math.max(b.y1, y);
      for (const j of [i - 1, i + 1, i - W, i + W])
        if (j >= 0 && j < core.length && core[j] && label[j]! < 0 && Math.abs((j % W) - x) <= 1) {
          label[j] = blobs.length;
          stack.push(j);
        }
    }
    blobs.push(b);
  }
  const toBase = (cx: number, cy: number) => ({ x: ((cx / W) * videoW - t.dx) / t.s, y: ((cy / H) * videoH - t.dy) / t.s });
  const rectOf = (b: (typeof blobs)[number]): Rect => {
    const p0 = toBase(b.x0, b.y0);
    const p1 = toBase(b.x1 + 1, b.y1 + 1);
    return { x: p0.x, y: p0.y, w: p1.x - p0.x, h: p1.y - p0.y };
  };
  const overlapRatio = (r: Rect) =>
    exclude.reduce((sum, e) => {
      const w = Math.min(r.x + r.w, e.x + e.w) - Math.max(r.x, e.x);
      const h = Math.min(r.y + r.h, e.y + e.h) - Math.max(r.y, e.y);
      return sum + (w > 0 && h > 0 ? w * h : 0);
    }, 0) / (r.w * r.h);
  const cands = blobs
    .filter((b) => {
      const r = rectOf(b);
      const aspect = r.w / r.h;
      return b.area >= W * H * 0.02 && aspect >= 1.05 && aspect <= 2.2 && overlapRatio(r) < 0.2;
    })
    .sort((a, b) => b.area - a.area);
  const b = cands[0];
  if (!b) return null;
  // 削った分と、暗い場面で動きの小さい縁を取り戻す: 外側の 1 列（行）の揺れの平均が、塊の中の平均の半分（最低 10）より大きい間、枠を広げる。
  // 隣に手元の映像のような別の動く枠があっても、揺れの大きさが違うので、そこで止まる
  const mean = (xs: number[]) => xs.reduce((s, v) => s + v, 0) / Math.max(xs.length, 1);
  let inside = 0;
  for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) inside += std[y * W + x]!;
  inside /= (b.y1 - b.y0 + 1) * (b.x1 - b.x0 + 1);
  const GROW = Math.max(10, inside * 0.5);
  const col = (x: number, y0: number, y1: number) => mean(Array.from({ length: y1 - y0 + 1 }, (_, k) => std[(y0 + k) * W + x]!));
  const row = (y: number, x0: number, x1: number) => mean(Array.from({ length: x1 - x0 + 1 }, (_, k) => std[y * W + x0 + k]!));
  for (let changed = true; changed; ) {
    changed = false;
    if (b.x0 > 0 && col(b.x0 - 1, b.y0, b.y1) > GROW) {
      b.x0--;
      changed = true;
    }
    if (b.x1 < W - 1 && col(b.x1 + 1, b.y0, b.y1) > GROW) {
      b.x1++;
      changed = true;
    }
    if (b.y0 > 0 && row(b.y0 - 1, b.x0, b.x1) > GROW) {
      b.y0--;
      changed = true;
    }
    if (b.y1 < H - 1 && row(b.y1 + 1, b.x0, b.x1) > GROW) {
      b.y1++;
      changed = true;
    }
  }
  const p0 = toBase(b.x0, b.y0);
  const p1 = toBase(b.x1 + 1, b.y1 + 1);
  return { x: p0.x, y: p0.y, w: p1.x - p0.x, h: p1.y - p0.y };
}
