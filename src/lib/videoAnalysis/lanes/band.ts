import type { Profile } from "@/types/videoAnalysis/layout";
import type { GrayImage } from "@/types/videoAnalysis/video";

/** ノーツの明るさ。レーンの地は 10 前後、青いノーツはスキンによって 150 前後まで暗い */
const BRIGHT = 100;
/** 横 1 行のうち明るい画素がこの割合以上なら「ノーツの線」 */
const FILL = 0.8;

/**
 * 帯の中に、レーン幅いっぱいの明るい横線（ノーツ）がある レーンをビットで返す（ビット 0 = 皿）
 * @param band 帯のグレースケール画像（基準の縮尺。左端が bandX）
 */
export function laneBits(band: GrayImage, lanes: Profile["lanes"], bandX: number): number {
  let bits = 0;
  lanes.forEach(([lx0, lx1], lane) => {
    const x0 = lx0 - bandX;
    const x1 = lx1 - bandX;
    const need = Math.ceil((x1 - x0 + 1) * FILL);
    for (let y = 0; y < band.height; y++) {
      let n = 0;
      const row = y * band.width;
      for (let x = x0; x <= x1; x++) if (band.data[row + x]! > BRIGHT) n++;
      if (n >= need) {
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
