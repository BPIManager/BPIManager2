import { analysisError } from "@/lib/videoAnalysis/errors";
/**
 * textage の圧縮形式（"#" で始まる小節の文字列）を読む。textage の bars_() の "#" の分岐と同じ計算。
 * 位置は小節長 ln（4/4 = 384）の単位で、ノーツの位置は floor(位置 / 3)（1 小節 = 128）にする。
 *
 * - 鍵盤のモードで始まり、"-" で皿のモードに、"_" で残りを皿の位置の一覧として読んで終わる
 * - C c R r P p: 一定の間隔（v2p）ごとに、同じ鍵盤（皿のモードでは皿）を置く
 * - B b Q q O o X x Z S s T t U: 一定の間隔ごとの有無を base64 で詰めたもの（鍵盤は 1 文字で 2 か所の鍵盤番号、皿は 1 文字で 6 か所の有無）
 * - 1〜7: その鍵盤を、続く 2 文字の位置に置く。9・8: 鍵盤 1（9 のみ）と、1 文字のビットで選んだ鍵盤 2〜7 を、同じ位置に置く
 */

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const b64 = (c: string) => B64.indexOf(c);

/** 一定の間隔の指定: [開始, 間隔, 種類（0 = 同じ鍵盤を並べる、1 = base64 で有無を詰める）] */
const GRID: Record<string, [number, number, 0 | 1]> = {
  C: [0, 192, 0],
  c: [96, 192, 0],
  R: [0, 96, 0],
  r: [48, 96, 0],
  P: [0, 48, 0],
  p: [24, 48, 0],
  B: [0, 192, 1],
  b: [96, 192, 1],
  Q: [0, 96, 1],
  q: [48, 96, 1],
  O: [0, 48, 1],
  o: [24, 48, 1],
  X: [0, 24, 1],
  x: [12, 24, 1],
  Z: [0, 12, 1],
  S: [0, 64, 1],
  s: [32, 64, 1],
  T: [0, 32, 1],
  t: [16, 32, 1],
  U: [0, 16, 1],
};

/**
 * @param s "#" で始まる 1 小節の文字列
 * @param ln 小節長（4/4 = 384）
 * @returns [小節内の位置（1 小節 = 128）, レーン（0 = 皿）]
 */
export function decodeSharp(s: string, ln: number): [number, number][] {
  const out: [number, number][] = [];
  const put = (at: number, lane: number) => out.push([Math.floor(at / 3), lane]);
  let p = 1;
  let scratch = false;
  while (p < s.length) {
    const ch = s[p]!;
    if (ch === "-") {
      scratch = true;
      p++;
      continue;
    }
    if (ch === "_") {
      // 残りは皿の位置の一覧（"_" で終わるときは位置 0 の皿）
      const rest = p === s.length - 1 ? "AA" : s.slice(p + 1);
      for (let i = 0; i + 1 < rest.length; i += 2) put(b64(rest[i]!) * 64 + b64(rest[i + 1]!), 0);
      break;
    }
    const grid = GRID[ch];
    if (grid) {
      const [start, step, kind] = grid;
      if (kind === 0) {
        // 同じ鍵盤（皿のモードでは皿）を一定の間隔で並べる
        const lane = scratch ? 0 : Number(s[p + 1]);
        p += scratch ? 1 : 2;
        if (lane === 0 && !scratch) continue;
        for (let at = start; at < ln; at += step) put(at, lane);
      } else {
        const chars = Math.ceil(((scratch ? 1 : 3) * ln) / 6 / step);
        const code = s.slice(p + 1, p + 1 + chars);
        p += chars + 1;
        const lanes: number[] = [];
        for (const c of code) {
          const v = b64(c);
          if (scratch) for (let bit = 5; bit >= 0; bit--) lanes.push((v >> bit) & 1);
          else lanes.push(Math.floor(v / 8), v % 8);
        }
        let i = 0;
        for (let at = start; at < ln; at += step, i++) {
          const v = lanes[i] ?? 0;
          if (v) put(at, scratch ? 0 : v);
        }
      }
      continue;
    }
    if (ch >= "1" && ch <= "7") {
      put(b64(s[p + 1]!) * 64 + b64(s[p + 2]!), Number(ch));
      p += 3;
      continue;
    }
    if (ch === "8" || ch === "9") {
      const at = b64(s[p + 2]!) * 64 + b64(s[p + 3]!);
      if (ch === "9") put(at, 1);
      const mask = b64(s[p + 1]!);
      for (let i = 0; i < 6; i++) if (mask & (1 << i)) put(at, i + 2);
      p += 4;
      continue;
    }
    throw analysisError("chartSymbol", ch);
  }
  return out;
}
