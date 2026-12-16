import { GALLERY_MAX_EDGE } from "@/constants/profile/gallery";

export interface CompressedImage {
  blob: Blob;
  contentType: "image/webp" | "image/jpeg";
  width: number;
  height: number;
}

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));

/**
 * 長辺 1600px に縮めて描き直す。描き直すので撮影位置などの EXIF は残らない。
 * WebP に書き出せないブラウザ（PNG が返る）では JPEG にする
 */
export async function compressImage(file: File): Promise<CompressedImage> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const scale = Math.min(
    1,
    GALLERY_MAX_EDGE / Math.max(bitmap.width, bitmap.height),
  );
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const webp = await encode(canvas, "image/webp");
  if (webp?.type === "image/webp") {
    return { blob: webp, contentType: "image/webp", width, height };
  }
  const jpeg = await encode(canvas, "image/jpeg");
  if (!jpeg) throw new Error("Failed to encode image");
  return { blob: jpeg, contentType: "image/jpeg", width, height };
}
