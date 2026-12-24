import type {
  ShareCardInput,
  ShareCardKind,
  ShareCardShape,
} from "@/types/share/card";
import { fontFamily, readPalette } from "./_shared";
import { drawDayCard } from "./day";
import { drawSongCard } from "./song";

/** 横は X のタイムライン、縦は縦長の投稿に合わせた大きさ */
export const SHARE_CARD_SIZE: Record<
  ShareCardShape,
  { width: number; height: number }
> = {
  wide: { width: 1200, height: 675 },
  tall: { width: 1080, height: 1350 },
};

const FONT_TIMEOUT_MS = 2500;

/** 使う文字のフォントを読み込む。遅いときは待たずに手元のフォントで描く */
async function loadFonts(input: ShareCardInput): Promise<void> {
  const text = [
    "BPIM2 CLEAR HARD EASY ASSIST FAILED FULLCOMBO NOTES CHORD PEAK CHARGE SCRATCH SOFLAN 0123456789+-.…",
    input.period,
    input.userName ?? "",
    ...Object.values(input.labels),
    ...input.songs.map((s) => s.title + s.chart),
  ].join("");
  const family = fontFamily();
  const load = Promise.all(
    [600, 700, 800].map((w) =>
      document.fonts.load(`${w} 40px ${family}`, text),
    ),
  ).catch(() => []);
  await Promise.race([
    load,
    new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS)),
  ]);
}

/**
 * 更新ログのシェアカードを、今のテーマの色で PNG にする。
 * @returns 作れなかったときは null
 */
export async function renderShareCard(
  input: ShareCardInput,
  kind: ShareCardKind,
  shape: ShareCardShape,
): Promise<Blob | null> {
  await loadFonts(input);
  const canvas = document.createElement("canvas");
  Object.assign(canvas, SHARE_CARD_SIZE[shape]);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const palette = readPalette();
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const draw = kind === "day" ? drawDayCard : drawSongCard;
  draw(ctx, input, shape, palette);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
