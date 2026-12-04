import type { Profile } from "@/types/videoAnalysis/layout";
import type { GrayImage } from "@/types/videoAnalysis/video";

/**
 * ノーツの明るさ。レーンの地は 5〜25 くらい。スキンによってはノーツが暗く、中にグラデーションがあり
 * （赤い皿のノーツは 80 前後、灰色のノーツは 130 前後）、100 を境にすると取りこぼす
 */
const BRIGHT = 60;
/** 横 1 行のうち明るい画素がこの割合以上なら、ノーツの行 */
const FILL = 0.5;
/** ノーツの上端: 2 行上よりこれだけ明るくなる（押したときにレーンを照らす光は、なだらかに明るくなるので当たらない） */
const EDGE = 35;
/** ノーツの太さの下限（行）。小節線（1〜2 行）を外す */
const MIN_ROWS = 3;
/**
 * 帯に入ったと捉えたときの、ノーツの下端の、帯の上端からの距離（px）。上端（帯の 2 行目から探す）+ ノーツの太さ（約 11px）。
 * 判定ラインに届く位置・落ちてくる枠は、ノーツの下端で合わせる
 */
export const NOTE_BOTTOM_AT_ONSET = 13;

/**
 * 帯の中に、ノーツの上端がある レーンをビットで返す（ビット 0 = 皿）。
 * ノーツは上端のくっきりした平らな長方形なので、「暗い所から急に明るくなり、そのまま MIN_ROWS 行以上明るい」所をノーツとする
 * @param band 帯のグレースケール画像（基準の縮尺。左端が bandX）
 * @param rows ノーツの上端を、帯の上から何行目までで探すか（既定は帯の全体）
 */
export function laneBits(band: GrayImage, lanes: Profile["lanes"], bandX: number, rows = band.height): number {
  let bits = 0;
  const mean = new Float32Array(band.height);
  const lit = new Uint8Array(band.height);
  lanes.forEach(([lx0, lx1], lane) => {
    const x0 = lx0 - bandX;
    const x1 = lx1 - bandX;
    const need = Math.ceil((x1 - x0 + 1) * FILL);
    for (let y = 0; y < band.height; y++) {
      let n = 0;
      let sum = 0;
      const row = y * band.width;
      for (let x = x0; x <= x1; x++) {
        const v = band.data[row + x]!;
        sum += v;
        if (v > BRIGHT) n++;
      }
      mean[y] = sum / (x1 - x0 + 1);
      lit[y] = n >= need ? 1 : 0;
    }
    const last = Math.min(rows, band.height - MIN_ROWS + 1);
    for (let y = 2; y < last; y++) {
      if (!lit[y] || mean[y]! - mean[y - 2]! < EDGE) continue;
      let run = 1;
      while (run < MIN_ROWS && lit[y + run]) run++;
      if (run >= MIN_ROWS) {
        bits |= 1 << lane;
        break;
      }
    }
  });
  return bits;
}

/**
 * レーンごとに、ノーツが帯に入った時刻（ms）。入ったのは、帯の中に見えた最初のフレームと、その前のフレームの間なので、
 * 2 つのフレームの真ん中の時刻にする（見えたフレームの時刻だと、平均で半フレーム遅れる）
 */
export function onsets(bits: Uint8Array, frameMs: ArrayLike<number>): number[][] {
  const out: number[][] = Array.from({ length: 8 }, () => []);
  for (let i = 1; i < bits.length; i++) {
    const rise = bits[i]! & ~bits[i - 1]!;
    if (!rise) continue;
    const t = (frameMs[i - 1]! + frameMs[i]!) / 2;
    for (let lane = 0; lane < 8; lane++) if ((rise >> lane) & 1) out[lane]!.push(t);
  }
  return out;
}
