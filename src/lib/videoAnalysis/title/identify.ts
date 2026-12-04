import type { TextageSong } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import type { FrameClues } from "./fromFrame";
import { normalizeTitle, normalizedSimilarity } from "@bpim/textage";

const DIFFICULTIES: Difficulty[] = ["BEGINNER", "NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA"];

/** 難易度の文字（ANOTHER など）を読み違いごと照合する。近いものが無ければ null */
export function difficultyFromText(text: string): Difficulty | null {
  const t = normalizeTitle(text);
  if (!t) return null;
  let best: [Difficulty | null, number] = [null, 0];
  for (const d of DIFFICULTIES) {
    const s = normalizedSimilarity(t, d.toLowerCase());
    if (s > best[1]) best = [d, s];
  }
  return best[1] >= 0.6 ? best[0] : null;
}

/** 難易度の札の色（彩度の高い画素の色相の中央値）から、難易度を決める */
export function difficultyFromColor(img: ImageData): Difficulty | null {
  const hues: number[] = [];
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i]! / 255, g = d[i + 1]! / 255, b = d[i + 2]! / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (max < 0.3 || max - min < 0.35) continue;
    let h = max === r ? (g - b) / (max - min) : max === g ? 2 + (b - r) / (max - min) : 4 + (r - g) / (max - min);
    h = (h * 60 + 360) % 360;
    hues.push(h);
  }
  if (hues.length < 50) return null;
  hues.sort((a, b) => a - b);
  const h = hues[hues.length >> 1]!;
  if (h < 25 || h >= 330) return "ANOTHER";
  if (h < 75) return "HYPER";
  if (h < 170) return "BEGINNER";
  if (h < 255) return "NORMAL";
  return "LEGGENDARIA";
}

/** 「Lv.12」などからレベル（1〜12）を読む */
export function levelFromText(text: string): number | null {
  const m = text.normalize("NFKC").match(/(\d{1,2})/);
  const v = m ? Number(m[1]) : NaN;
  return v >= 1 && v <= 12 ? v : null;
}

/** 多数決（null は数えない） */
function vote<T>(xs: (T | null)[]): T | null {
  const count = new Map<T, number>();
  for (const x of xs) if (x !== null) count.set(x, (count.get(x) ?? 0) + 1);
  let best: [T | null, number] = [null, 0];
  for (const [k, v] of count) if (v > best[1]) best = [k, v];
  return best[0];
}

/**
 * OCR した画面の行を textage の曲一覧と照合し、近い順に候補を返す。
 * 曲名の欄の場所は画面の配置で変わるので、画面のすべての行のうち、その曲の曲名・アーティストにいちばん近い行で比べる。
 * 難易度は難易度名の文字と札の色、レベルはその近くの数字の多数決で決める
 */
export function identifySong(clues: FrameClues[], songs: TextageSong[], limit = 5): SongCandidate[] {
  const difficulty = vote(clues.flatMap((c) => [c.difficulty, c.color])) ?? "ANOTHER";
  const level = vote(clues.map((c) => c.level)) ?? 12;
  const lines = [...new Set(clues.flatMap((c) => c.lines).map(normalizeTitle))].filter((l) => l.length >= 2);
  if (lines.length === 0) return [];
  const best = (target: string) => (target ? Math.max(...lines.map((l) => normalizedSimilarity(l, target))) : 0);
  const scored = songs.map((song) => ({ ref: { song, difficulty, level }, score: 0.75 * best(normalizeTitle(song.title)) + 0.25 * best(normalizeTitle(song.artist)) }));
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
