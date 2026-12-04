import type { JudgeField } from "@/types/videoAnalysis/judge";
import type { Rect } from "@/types/videoAnalysis/video";
import type { PanelVariant, PanelVariantId, Profile, ProfileId } from "@/types/videoAnalysis/layout";

/** 基準の座標の幅（どの配置も 1080p で書いている） */
export const BASE_W = 1920;

/**
 * プレーする場所の配置ごとの座標（1080p）。どれかは、OCR で読んだ目印（anchors）がいちばんよく当てはまるもので決める。
 * 目印の座標は、実際の動画を OCR したときの文字の枠の中心
 */
const P1_STREAM: Profile = {
  id: "1p-stream",
  side: "1P",
  anchors: [
    { text: "SUB-LENGTH", x: 226, y: 187 },
    { text: "NOTES TIME", x: 357, y: 187.5 },
    { text: "GROOVE GAUGE", x: 101, y: 884 },
    { text: "HI-SPEED", x: 434.5, y: 952.5 },
    { text: "SCORE", x: 217.5, y: 951.5 },
  ],
  lanes: [
    [78, 161],
    [170, 215],
    [224, 256],
    [266, 311],
    [320, 352],
    [362, 407],
    [416, 448],
    [458, 503],
  ],
  band: { x: 0, w: 540, h: 50 },
  judgeLineY: 718,
  overlay: { tagX: 514, tagAlign: "left", keyLabelY: 772, emptyPoor: { x: 290, y: 650 } },
};

export const PROFILES: Record<ProfileId, Profile> = {
  // 1P 側（左端にレーン）。レーンの右に SUB-LENGTH・NOTES TIME の欄がある画面
  "1p-stream": P1_STREAM,
  // 1P 側で、その欄が無い画面。レーンの位置は同じで、ゲージ・SCORE・HI-SPEED の文字は 2P 側を左右反転した位置にある
  "1p-standard": {
    ...P1_STREAM,
    id: "1p-standard",
    anchors: [
      { text: "GROOVE GAUGE", x: 111, y: 885 },
      { text: "HI-SPEED", x: 417, y: 947.5 },
      { text: "SCORE", x: 241, y: 947 },
    ],
  },
  // 2P 側（右端にレーン、皿は右）
  "2p-standard": {
    id: "2p-standard",
    side: "2P",
    anchors: [
      { text: "GROOVE GAUGE", x: 1809, y: 885 },
      { text: "HI-SPEED", x: 1503, y: 947.5 },
      { text: "SCORE", x: 1679, y: 947 },
    ],
    lanes: [
      [1758, 1841],
      [1411, 1463],
      [1470, 1503],
      [1509, 1560],
      [1566, 1599],
      [1605, 1655],
      [1662, 1695],
      [1701, 1751],
    ],
    band: { x: 1380, w: 540, h: 50 },
    judgeLineY: 516,
    overlay: { tagX: 1398, tagAlign: "right", keyLabelY: 780, emptyPoor: { x: 1600, y: 450 } },
  },
};

export const PROFILE_IDS = Object.keys(PROFILES) as ProfileId[];

/** 判定表の各欄の行の高さ（どの並びでも同じ: PG・GR・GD・BD・PR・CB、FAST は GD の行、SLOW は CB の行） */
const ROWS: Record<Exclude<JudgeField, "fast" | "slow">, number> = { pg: 43, gr: 59, gd: 75, bd: 91, pr: 107, cb: 123 };

const fields = (counts: [number, number], fs: [number, number]): PanelVariant["fields"] => ({
  pg: [ROWS.pg, ...counts],
  gr: [ROWS.gr, ...counts],
  gd: [ROWS.gd, ...counts],
  bd: [ROWS.bd, ...counts],
  pr: [ROWS.pr, ...counts],
  cb: [ROWS.cb, ...counts],
  fast: [ROWS.gd, ...fs],
  slow: [ROWS.cb, ...fs],
});

/** 判定表の並び。どちらかは、その並びで読んだ数字のつじつま（FAST + SLOW = GR + GD）が合う方で決める（src/lib/videoAnalysis/video/scan.worker.ts） */
export const PANEL_VARIANTS: Record<PanelVariantId, PanelVariant> = {
  "fs-right": { id: "fs-right", w: 330, h: 165, fromJudge: { x: -71, y: -24.5 }, fields: fields([64, 124], [140, 195]) },
  "fs-left": { id: "fs-left", w: 190, h: 150, fromJudge: { x: -131, y: -24 }, fields: fields([114, 176], [10, 66]) },
};

/**
 * ノーツの通過を見る 2 本の帯の、判定ラインからの高さ（帯の上端まで）。判定ラインの上の判定の文字（GREAT 123 など。
 * 判定ラインの 110〜190px 上）より上に置く。LIFT で判定ラインが上がっても、帯が判定ラインより下に来ないように判定ラインから決める
 */
const BAND_ABOVE = { a: 395, b: 260 };
/** 下の帯を下げてよい限界（帯の上端の、判定ラインからの高さ）。帯の下端が判定の文字（判定ラインの 190px 上まで）にかからない所 */
const B_LOWEST = 245;
/** 帯の上端を、レーンカバー（SUD+）の下端からこれだけ離す */
const COVER_MARGIN = 8;

/**
 * 判定ラインの高さ judgeY・レーンカバーの下端 laneTop のときの 2 本の帯（基準の座標）。
 * LIFT で判定ラインが上がり、上の帯がレーンカバーに隠れるときは、上の帯をカバーのすぐ下に下ろし、
 * 下の帯は判定の文字にかからない所まで下げて、2 本の間を空ける（間が流れる速さを測る長さになる）
 */
export function bandsAt(p: Profile, judgeY: number, laneTop = 0): { a: Rect; b: Rect } {
  const at = (y: number): Rect => ({ x: p.band.x, y: Math.max(0, Math.round(y)), w: p.band.w, h: p.band.h });
  const top = laneTop > 0 ? laneTop + COVER_MARGIN : 0;
  const a = judgeY - BAND_ABOVE.a;
  if (a >= top) return { a: at(a), b: at(judgeY - BAND_ABOVE.b) };
  // 判定ラインがとても高いときは、下の帯が判定の文字にかかっても、上の帯を画面の上端に置ける高さは残す（2 本が重なると速さを測れない）
  const b = Math.max(judgeY - B_LOWEST, p.band.h);
  // カバーが低すぎて 2 本が重なるなら、上の帯の一部はカバーに隠れるのを受け入れて、重ならない所に置く
  return { a: at(Math.min(top, b - p.band.h)), b: at(b) };
}

/** 1 フレームから読む部分（判定表と 2 本の帯）を、縦に詰めて並べた作業用キャンバスでの位置 */
export function probeLayout(p: Profile, v: PanelVariant) {
  return {
    w: Math.max(v.w, p.band.w),
    h: v.h + 2 * p.band.h,
    panel: { x: 0, y: 0 },
    bandA: { x: 0, y: v.h },
    bandB: { x: 0, y: v.h + p.band.h },
  };
}
