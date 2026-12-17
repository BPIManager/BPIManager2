import type { DeltaWords } from "@/lib/videoAnalysis/analysis/timing";
import type { Judge, Timing } from "./domain";
import type { LayoutTransform, ProfileId } from "./layout";
import type { Tempo } from "./chart";
import type { Tally } from "./summary";
import type { JudgeCounts } from "./judge";
import type { Rect } from "./video";
import type { SpeedSpan } from "./lanes";

/** 書き出す動画に描く印の対象 */
export type MarkFilter = { miss: boolean; good: boolean; great: boolean; timing: boolean };

/** 動画に重ねるもの */
export type Layers = {
  /** 空 POOR が出た瞬間 */
  emptyPoor: boolean;
  /** 曲が終わったあとの、レーン別・パターン別のまとめ */
  summary: boolean;
  /** その時点までの判定の数・FAST/SLOW・レーン別の取りこぼし・直近のミス・ミスの位置（曲の動画の上に薄く） */
  stats: boolean;
  /** 統計の早い・遅いの履歴を、皿と鍵盤 1〜7 のレーンごとに分ける（stats を出すときだけ） */
  laneHitErrors: boolean;
  /** 鍵盤の上に、元の譜面のどのレーンか（RANDOM の配置）を出す */
  keyLabels: boolean;
};

export type ExportOptions = {
  marks: MarkFilter;
  layers: Layers;
  claps: boolean;
  /** 0〜1 */
  clapVolume: number;
  /** ハンドクラップをずらす量（ms、+ で遅く） */
  clapOffsetMs: number;
  /** 統計のパネルを置く枠（基準の座標）。null なら曲の動画の左上に自動で置く */
  statsRect: Rect | null;
};

/** ミス集の設定 */
export type ClipOptions = {
  /** GOOD も入れるか（BAD・見逃し POOR は常に入れる） */
  good: boolean;
  /** 前後に含める長さ（ms） */
  padMs: number;
  /** 再生速度（0.5 = 半分の速さ） */
  rate: number;
};

/** 譜面の 1 ノーツ（画面の配置・映像の時刻で） */
export type SceneNote = {
  index: number;
  /** 画面のレーン（0 = 皿） */
  lane: number;
  /** 画面のレーンが分かっているか（S-RANDOM などで帯から見つからなかったノーツは、落ちてくる枠を出さない） */
  laneKnown: boolean;
  /** 譜面の元のレーン */
  origLane: number;
  measure: number;
  pos: number;
  /** 判定ラインに届く映像の時刻（ms） */
  hitMs: number;
  /** 判定ラインに届くときの譜面の位置（1 拍 = 32）。落ちてくる途中の高さは、いまの譜面の位置との差で決まる */
  hitPos: number;
  /** 判定表にこのノーツの判定が数えられた映像の時刻（ms）。画面の判定表・EX スコアと同じ時刻 */
  judgedMs: number;
  judge: Judge;
  timing: Timing | null;
  /** 同じフレームで判定が混ざった同時押しのどれか */
  ambiguous: boolean;
  deltaMs: number;
};

/** 小節ごとの区切りと、取りこぼしの数 */
export type SceneMeasure = { n: number; startMs: number; endMs: number; notes: number; gr: number; gd: number; bd: number; poor: number; fast: number; slow: number };

/** 動画に重ねて描くための材料。時刻はすべて映像の時刻（ms）、座標は 1080p */
export type Scene = {
  /** 譜面の位置 ↔ 時刻（BPM の変わり目） */
  tempo: Tempo;
  /** 映像の時刻 - 譜面の時刻 */
  offsetMs: number;
  /** 流れる速さ（曲の途中で HI-SPEED を変えたら、区間ごと） */
  speeds: SpeedSpan[];
  /** 判定ラインの高さ（基準の座標。LIFT で動く） */
  judgeLineY: number;
  /** ノーツが見え始める高さ（基準の座標。SUD+ で動く） */
  laneTopY: number;
  notes: SceneNote[];
  /** 印を付けるノーツ（notes のうち、MarkFilter で選んだもの） */
  marks: SceneNote[];
  measures: SceneMeasure[];
  /** 判定表の値が変わった時刻と、その値（画面の判定表と同じ数を出すため、読み取りをそのまま使う） */
  counts: { ms: number; c: JudgeCounts }[];
  emptyPoorMs: number[];
  /** 曲が終わった時刻（最後のノーツ + 少し） */
  endMs: number;
  /** 画面のレーン別の集計（曲の終わりのまとめに出す。0 = 皿） */
  lanes: Tally[];
  /** 統計のパネルと曲の終わりのまとめに、全体と並べて出す要素（名前と、その要素のノーツ番号） */
  elements: { label: string; notes: Set<number> }[];
  labels: OverlayLabels;
  layers: Layers;
  showTiming: boolean;
  /** 基準の座標 → 動画の画素 */
  transform: LayoutTransform;
  /** 曲の動画（BGA）の枠（基準の座標）。まとめはここに重ねる */
  bga: Rect;
  /** 統計のパネルを置く枠（基準の座標） */
  statsRect: Rect;
  /** プレーする場所の配置（レーン・判定ラインの位置） */
  profile: ProfileId;
  /** 曲を通して同じ配置なら、画面の鍵盤 1〜7 に来る譜面のレーン。途中で変わるなら null */
  perm: number[] | null;
};

/**
 * 動画に描く文字（画面の言語に合わせる）。{n} などは描くときに埋める
 * - key: 「鍵盤{n}」、measure: 「{n}小節」、beat: 「{n}拍目」、clipTitle: 「ミス集 {i} / {total}」、clipRate: 「{rate} 倍速」
 */
export type OverlayLabels = {
  lanesLost: string;
  recentLost: string;
  measureChart: string;
  emptyPoorShort: string;
  emptyPoorLong: string;
  summaryTitle: string;
  summaryLanes: string;
  /** 二重の円の凡例（外側・内側） */
  ringRecent: string;
  ringWhole: string;
  /** 要素ごとのスコアレートの「全体」 */
  total: string;
  scratch: string;
  key: string;
  measure: string;
  beat: string;
  clipTitle: string;
  clipRate: string;
  /** 推定のずれの表記に使う言葉 */
  delta: DeltaWords;
  /** ずれの帯の下に添える「推定値」の断り書き */
  estimateNote: string;
};

export type Clap = { ms: number; kind: "key" | "scratch" };

export type ExportRequest = { kind: "full"; file: File; scene: Scene; claps: Clap[]; options: ExportOptions } | { kind: "clips"; file: File; scene: Scene; claps: Clap[]; options: ExportOptions; clip: ClipOptions };

export type ExportMessage =
  | { type: "progress"; ratio: number; done: number; total: number; thumb?: ImageBitmap }
  | { type: "done"; blob: Blob }
  | { type: "error"; message: string };
