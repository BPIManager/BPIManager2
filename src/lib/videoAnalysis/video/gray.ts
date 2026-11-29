import type { GrayImage } from "@/types/videoAnalysis/video";

/**
 * RGBA の一部を、グレースケール（ITU-R BT.601。OpenCV の COLOR_BGR2GRAY と同じ重み）にして切り出す
 * @param rgba 元の画素
 * @param stride 元の画像の幅
 */
export function toGray(rgba: Uint8ClampedArray, stride: number, x: number, y: number, w: number, h: number): GrayImage {
  const data = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) {
    let s = ((y + j) * stride + x) * 4;
    let d = j * w;
    for (let i = 0; i < w; i++, s += 4, d++) data[d] = (rgba[s]! * 299 + rgba[s + 1]! * 587 + rgba[s + 2]! * 114 + 500) / 1000;
  }
  return { width: w, height: h, data };
}
