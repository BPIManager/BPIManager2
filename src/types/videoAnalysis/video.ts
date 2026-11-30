import type { PanelReading } from "./judge";
import type { Layout, LayoutTransform, ProfileId } from "./layout";

export type Rect = { x: number; y: number; w: number; h: number };

/** グレースケールの画像（1 画素 1 バイト） */
export type GrayImage = { width: number; height: number; data: Uint8Array };

/** 配置を調べるために、曲の途中から取り出したフレーム */
export type ProbeResult = { width: number; height: number; durationMs: number; frames: ImageData[] };

/** 動画を 1 回通して読んだ結果 */
export type ScanResult = {
  width: number;
  height: number;
  durationMs: number;
  layout: Layout;
  /** フレームごとの映像の時刻（ms） */
  frameMs: Float64Array;
  /** フレームごとの判定表の読み取り */
  panels: PanelReading[];
  /** フレームごとの、上の帯・下の帯のレーン 8 本にノーツがあるか（ビット 0 = 皿） */
  bandA: Uint8Array;
  bandB: Uint8Array;
};

export type ScanRequest = { type: "probe"; file: File } | { type: "scan"; file: File; profile: ProfileId; transform: LayoutTransform; judge: { x: number; y: number } | null; detected: boolean };
export type ScanMessage =
  | { type: "probe"; result: ProbeResult }
  | { type: "progress"; done: number; total: number; thumb?: ImageBitmap }
  | { type: "done"; result: ScanResult }
  | { type: "error"; message: string };
