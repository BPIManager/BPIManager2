/** 進み具合に添える縮小画像の大きさ */
const THUMB_W = 320;
const THUMB_H = 180;

type Drawable = { draw: (ctx: OffscreenCanvasRenderingContext2D, dx: number, dy: number, dw: number, dh: number) => void };

/** 処理中のフレームの縮小画像を作り、ページへ送るまで 1 枚だけ持つ */
export class Thumbnailer {
  private canvas = new OffscreenCanvas(THUMB_W, THUMB_H);
  private ctx = this.canvas.getContext("2d")!;
  private pending: ImageBitmap | null = null;

  /** 動画のフレーム（mediabunny の VideoSample）か、描き終えたキャンバスから作る */
  capture(src: Drawable | OffscreenCanvas) {
    if (src instanceof OffscreenCanvas) this.ctx.drawImage(src, 0, 0, THUMB_W, THUMB_H);
    else src.draw(this.ctx, 0, 0, THUMB_W, THUMB_H);
    this.pending?.close();
    this.pending = this.canvas.transferToImageBitmap();
  }

  /** 持っている縮小画像を渡す（渡したら手放す） */
  take(): ImageBitmap | undefined {
    const b = this.pending ?? undefined;
    this.pending = null;
    return b;
  }
}
