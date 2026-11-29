import type { DigitTemplates, JudgeField, PanelReading } from "@/types/videoAnalysis/judge";
import type { GrayImage } from "@/types/videoAnalysis/video";

/** 数字の高さと、上下の余白（位置のずれを吸収する） */
export const DIGIT_H = 11;
const PAD = 1;
export const GLYPH_H = DIGIT_H + 2 * PAD;
export const GLYPH_W = 12;
/** これより明るい列に数字がある */
const THRESH = 110;

/** 欄ごとの、行の上端 y・左端 x・右端 x（判定表の中の座標）。配置ごとに違う（src/lib/video/profiles.ts） */
export type Fields = Record<JudgeField, readonly [number, number, number]>;
export const FIELD_KEYS: JudgeField[] = ["pg", "gr", "gd", "bd", "pr", "cb", "fast", "slow"];

/**
 * 1 行を、桁ごとのパッチ（GLYPH_H × GLYPH_W、中央寄せ）に分ける。桁の間には 3px 以上のすき間がある
 * @param panel 判定表のグレースケール画像
 */
export function segment(panel: GrayImage, field: JudgeField, fields: Fields): Float32Array[] {
  const [top, x0, x1] = fields[field];
  const y0 = top - PAD;
  const w = x1 - x0;
  const on = new Uint8Array(w);
  for (let x = 0; x < w; x++)
    for (let y = 0; y < GLYPH_H; y++)
      if (panel.data[(y0 + y) * panel.width + x0 + x]! > THRESH) {
        on[x] = 1;
        break;
      }
  const glyphs: Float32Array[] = [];
  let x = 0;
  while (x < w) {
    if (!on[x]) {
      x++;
      continue;
    }
    const s = x;
    while (x < w && on[x]) x++;
    if (x - s < 2) continue;
    let from = s;
    let gw = x - s;
    if (gw > GLYPH_W) {
      from += (gw - GLYPH_W) >> 1;
      gw = GLYPH_W;
    }
    const out = new Float32Array(GLYPH_H * GLYPH_W);
    const o = (GLYPH_W - gw) >> 1;
    for (let y = 0; y < GLYPH_H; y++)
      for (let i = 0; i < gw; i++) out[y * GLYPH_W + o + i] = panel.data[(y0 + y) * panel.width + x0 + from + i]!;
    glyphs.push(out);
  }
  return glyphs;
}

/** 最も近い見本の数字と、その差（画素あたりの平均） */
export function classify(glyph: Float32Array, templates: DigitTemplates): [number, number] {
  let best = -1;
  let bestErr = Infinity;
  for (const [d, list] of Object.entries(templates)) {
    for (const t of list) {
      let e = 0;
      // いちばん近いものより離れたら、そこで打ち切る
      for (let i = 0; i < glyph.length && e < bestErr; i++) e += Math.abs(glyph[i]! - t[i]!);
      if (e < bestErr) {
        bestErr = e;
        best = Number(d);
      }
    }
  }
  return [best, bestErr / glyph.length];
}

/** 1 欄の数字を読む。数字が無い（または桁が多すぎる）ときは null */
function readField(panel: GrayImage, f: JudgeField, templates: DigitTemplates, fields: Fields): number | null {
  const glyphs = segment(panel, f, fields);
  if (glyphs.length === 0 || glyphs.length > 5) return null;
  let v = 0;
  for (const g of glyphs) v = v * 10 + classify(g, templates)[0];
  return v;
}

/** 判定表の全欄を読む。数字が無い欄は null */
export function readPanel(panel: GrayImage, templates: DigitTemplates, fields: Fields): PanelReading {
  const out = {} as PanelReading;
  for (const f of FIELD_KEYS) out[f] = readField(panel, f, templates, fields);
  return out;
}

/** 前のフレームと、この差（0〜255）を超える画素が 1 つもなければ、同じ表示とみなす。圧縮のゆらぎよりは大きく、数字が変わったときの差よりは十分小さい */
const SAME_DIFF = 40;

/**
 * フレームを順に読むための判定表の読み手。判定表は判定があったときしか変わらないので、
 * 欄ごとに前のフレームの画素と比べ、変わっていない欄は前の読みをそのまま使う
 */
export class PanelReader {
  private prev = new Map<JudgeField, { strip: Uint8Array; value: number | null }>();

  constructor(
    private templates: DigitTemplates,
    private fields: Fields,
  ) {}

  read(panel: GrayImage): PanelReading {
    const out = {} as PanelReading;
    for (const f of FIELD_KEYS) {
      const strip = fieldStrip(panel, this.fields[f]);
      const last = this.prev.get(f);
      if (last && same(last.strip, strip)) {
        out[f] = last.value;
        continue;
      }
      out[f] = readField(panel, f, this.templates, this.fields);
      this.prev.set(f, { strip, value: out[f] });
    }
    return out;
  }
}

/** 1 欄の行（数字を探す範囲）の画素を切り出す */
function fieldStrip(panel: GrayImage, [top, x0, x1]: readonly [number, number, number]): Uint8Array {
  const w = x1 - x0;
  const out = new Uint8Array(w * GLYPH_H);
  for (let y = 0; y < GLYPH_H; y++) {
    const s = (top - PAD + y) * panel.width + x0;
    out.set(panel.data.subarray(s, s + w), y * w);
  }
  return out;
}

function same(a: Uint8Array, b: Uint8Array): boolean {
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i]! - b[i]!) > SAME_DIFF) return false;
  return true;
}

/** src/generated/digits.json（数字 → base64 の uint8 見本の配列）を見本にする */
export function decodeTemplates(json: Record<string, string[]>): DigitTemplates {
  const out: DigitTemplates = {};
  for (const [d, list] of Object.entries(json))
    out[Number(d)] = list.map((b64) => Float32Array.from(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))));
  return out;
}
