import type { VideoSample } from "mediabunny";
import type { GrayImage, Rect } from "@/types/videoAnalysis/video";

/** 先頭の面が明るさ（Y）の形式。動画の多くはこれで、色をグレーに直す計算がいらない */
const YUV = new Set(["I420", "I420A", "I422", "I422A", "I444", "I444A", "NV12"]);

/**
 * フレームの必要な枠だけを、明るさ（Y）のまま CPU へ写す（VideoFrame.copyTo の rect）。
 * キャンバスに描いてから読み戻すと、フレームの大部分を GPU から引き戻すことになるため
 */
export class LumaReader {
  /** 写し先（読むたびに作り直さない。同時に 2 回読まないこと） */
  private buf = new Uint8Array(0);

  /** このフレームを、明るさのまま読めるか（回転・縦横比の補正があるもの、RGB のものは読めない） */
  static supports(sample: VideoSample): boolean {
    return sample.format !== null && YUV.has(sample.format) && sample.rotation === 0 && sample.displayWidth === sample.visibleRect.width && sample.displayHeight === sample.visibleRect.height;
  }

  /**
   * 動画の画素の枠 src を、w × h のグレースケールにして読む（拡大・縮小は双線形）
   * @param src 動画の表示の座標（小数でよい）
   */
  async read(sample: VideoSample, src: Rect, w: number, h: number): Promise<GrayImage> {
    const vr = sample.visibleRect;
    // 色差の面が間引かれている形式では、枠の位置・大きさを偶数にそろえる必要がある
    const x0 = clampEven(Math.floor(src.x) - 1, vr.width);
    const y0 = clampEven(Math.floor(src.y) - 1, vr.height);
    const x1 = Math.min(vr.width, ceilEven(src.x + src.w + 2));
    const y1 = Math.min(vr.height, ceilEven(src.y + src.h + 2));
    const rect = { x: vr.left + x0, y: vr.top + y0, width: x1 - x0, height: y1 - y0 };
    const size = sample.allocationSize({ rect });
    if (this.buf.length < size) this.buf = new Uint8Array(size);
    const [plane] = await sample.copyTo(this.buf, { rect });
    const { offset, stride } = plane!;
    const full = sample.colorSpace.fullRange === true;
    const out = new Uint8Array(w * h);
    const sx = src.w / w;
    const sy = src.h / h;
    const cw = rect.width;
    const ch = rect.height;
    for (let j = 0; j < h; j++) {
      const fy = Math.min(Math.max(src.y + (j + 0.5) * sy - 0.5 - y0, 0), ch - 1);
      const iy = Math.min(Math.floor(fy), ch - 2);
      const ty = fy - iy;
      const r0 = offset + iy * stride;
      const r1 = r0 + stride;
      for (let i = 0; i < w; i++) {
        const fx = Math.min(Math.max(src.x + (i + 0.5) * sx - 0.5 - x0, 0), cw - 1);
        const ix = Math.min(Math.floor(fx), cw - 2);
        const tx = fx - ix;
        const b = this.buf;
        const top = b[r0 + ix]! + (b[r0 + ix + 1]! - b[r0 + ix]!) * tx;
        const bottom = b[r1 + ix]! + (b[r1 + ix + 1]! - b[r1 + ix]!) * tx;
        const y = top + (bottom - top) * ty;
        // 多くの動画の明るさは 16〜235 の範囲なので、0〜255 に広げる（キャンバスに描いたときと同じ値になる）
        out[j * w + i] = full ? y + 0.5 : Math.min(255, Math.max(0, ((y - 16) * 255) / 219 + 0.5));
      }
    }
    return { width: w, height: h, data: out };
  }
}

const clampEven = (v: number, max: number) => Math.min(Math.max(v, 0), max - 2) & ~1;
const ceilEven = (v: number) => Math.ceil(v / 2) * 2;
