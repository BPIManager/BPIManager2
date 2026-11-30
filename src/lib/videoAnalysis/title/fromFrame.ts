import type { Difficulty } from "@/types/videoAnalysis/domain";
import type { OcrBox } from "@/types/videoAnalysis/layout";
import { difficultyFromColor, difficultyFromText, levelFromText } from "./identify";

/** 1 フレームの OCR から取り出した、曲の手がかり */
export type FrameClues = { lines: string[]; difficulty: Difficulty | null; color: Difficulty | null; level: number | null };

/** 枠の中を切り出す（少し広げる） */
function crop(frame: ImageData, b: OcrBox, pad = 4): ImageData | null {
  const x = Math.max(0, Math.round(b.x0 - pad));
  const y = Math.max(0, Math.round(b.y0 - pad));
  const w = Math.min(frame.width - x, Math.round(b.x1 - b.x0 + pad * 2));
  const h = Math.min(frame.height - y, Math.round(b.y1 - b.y0 + pad * 2));
  if (w <= 0 || h <= 0) return null;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) data.set(frame.data.subarray(((y + j) * frame.width + x) * 4, ((y + j) * frame.width + x + w) * 4), j * w * 4);
  return new ImageData(data, w, h);
}

/**
 * フレーム全体の OCR から、曲名の候補になる行と、難易度・レベルを取り出す。
 * 曲名や難易度の欄の場所は画面の配置で変わるので、位置ではなく文字で探す:
 * 難易度は難易度名に近い行（色も見る）、レベルはその近くにある数字
 */
export function cluesOf(boxes: OcrBox[], frame: ImageData): FrameClues {
  let diffBox: OcrBox | null = null;
  let difficulty: Difficulty | null = null;
  for (const b of boxes) {
    const d = difficultyFromText(b.text);
    if (d) {
      diffBox = b;
      difficulty = d;
      break;
    }
  }
  const img = diffBox ? crop(frame, diffBox) : null;
  let level: number | null = null;
  if (diffBox) {
    const cx = (diffBox.x0 + diffBox.x1) / 2;
    const near = boxes
      .filter((b) => b !== diffBox && Math.abs((b.x0 + b.x1) / 2 - cx) < 160 && b.y0 >= diffBox.y0 - 10 && b.y0 <= diffBox.y1 + 60)
      .sort((a, b) => a.y0 - b.y0);
    for (const b of near) {
      level = levelFromText(b.text);
      if (level) break;
    }
  }
  return { lines: boxes.map((b) => b.text).filter((t) => t.trim().length >= 2), difficulty, color: img ? difficultyFromColor(img) : null, level };
}
