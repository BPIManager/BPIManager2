import type { JudgeField } from "./judge";
import type { Side } from "./playback";
import type { Rect } from "./video";

/** プレーする場所（レーン・ゲージなど）の配置の種類。プレーサイドとゲームの画面で決まり、プレイヤーの設定では動かない */
export type ProfileId = "1p-stream" | "1p-standard" | "2p-standard";

/** 判定表の並びの種類（FAST/SLOW が右にあるか左にあるか） */
export type PanelVariantId = "fs-right" | "fs-left";

/** プレーする場所の座標（基準は 1080p）。グラフ欄・BGA・判定表は、プレイヤーの設定で場所が変わるので含めない */
export type Profile = {
  id: ProfileId;
  side: Side;
  /** 位置の目印にする、プレーする場所と一緒に動く文字と、その中心 */
  anchors: { text: string; x: number; y: number }[];
  /** レーンの x の範囲（両端含む）。0 = 皿、1〜7 = 鍵盤 */
  lanes: readonly (readonly [number, number])[];
  /** ノーツの通過を見る帯の横の範囲と高さ。縦の位置は判定ラインから決める（src/lib/videoAnalysis/video/profiles.ts の bandsAt） */
  band: { x: number; w: number; h: number };
  /** 判定ラインの高さの既定値（動画から見つからないとき。LIFT を使うと上がる） */
  judgeLineY: number;
  /** 重ねて描くものの置き場所 */
  overlay: { tagX: number; tagAlign: "left" | "right"; keyLabelY: number; emptyPoor: { x: number; y: number } };
};

/** 判定表の並びごとの座標（基準の縮尺） */
export type PanelVariant = {
  id: PanelVariantId;
  /** 判定表の大きさ */
  w: number;
  h: number;
  /** 「JUDGE」の文字の中心から見た、判定表の左上 */
  fromJudge: { x: number; y: number };
  /** 各欄の、行の上端 y・左端 x・右端 x（判定表の中の座標） */
  fields: Record<JudgeField, readonly [number, number, number]>;
};

/** 基準の座標 → 動画の画素: video = base * s + (dx, dy) */
export type LayoutTransform = { s: number; dx: number; dy: number };

/** 動画ごとに特定した画面の配置 */
export type Layout = {
  profile: ProfileId;
  /** プレーする場所の、基準の座標 → 動画の画素 */
  transform: LayoutTransform;
  panel: { variant: PanelVariantId; x: number; y: number } | null;
  /** 曲の動画（BGA）が映っている枠（基準の座標）。見つからなければ null */
  bga: Rect | null;
  /** 判定ラインの高さ（基準の座標）。LIFT の高さはプレイヤーごとに違うので、動画の赤い線から測る */
  judgeLineY: number;
  /** ノーツが見え始める高さ（レーンカバーの下端。基準の座標）。SUD+ の高さもプレイヤーごとに違うので、レーンの動きから測る */
  laneTopY: number;
  /** ノーツの通過を見た 2 本の帯（基準の座標）。判定ラインとレーンカバーの高さから、読む前に決めたもの */
  bands: { a: Rect; b: Rect };
  /** プレーする場所を OCR で特定できたか（できなければ、プレーサイドの既定の位置で読んだ） */
  detected: boolean;
};

/** OCR で読んだ 1 行と、その枠（画像の画素） */
export type OcrBox = { text: string; x0: number; y0: number; x1: number; y1: number };
