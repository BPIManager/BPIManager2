import { createCachedLoader, PADDLE_MODELS } from "@bpim/ocr";
import { analysisError } from "@/lib/videoAnalysis/errors";
import type { DownloadProgress } from "@/types/videoAnalysis/playback";

/**
 * 曲名の読み取り（OCR）に使うランタイムとモデル。ページの側（取得してよいかの確認・進み具合）と
 * OCR の Worker（読み込み）の両方から使う
 */

/**
 * ONNX Runtime の読み込み用スクリプトと WASM（JSEP 版）は、サイトには置かず、版を固定した CDN のパスから取る
 * （next.config.ts の CSP でこのパスだけを許可している。パッケージの版を上げたら両方を合わせる）
 */
export const ORT_DIST = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
export const ORT_WASM = `${ORT_DIST}ort-wasm-simd-threaded.jsep.wasm`;

/** PaddleOCR（PP-OCRv6 small・日本語を含む多言語）。ONNX 形式（WebGPU でも CPU でも読める） */
export const MODEL = PADDLE_MODELS.small;

/** 取得するものすべて */
export const MODEL_URLS = [ORT_WASM, MODEL.detection, MODEL.recognition, MODEL.charactersDictionary];

/** 一度取ったランタイムとモデルは、ブラウザの Cache Storage に置いて使い回す（OCR の Worker と共有） */
export const OCR_CACHE = "video-analysis-ocr-v1";

const openCache = () => (typeof caches === "undefined" ? Promise.resolve(null) : caches.open(OCR_CACHE).catch(() => null));

/**
 * すべてキャッシュにあるか。Cache Storage が使えない（プライベートブラウズなど）ときは、
 * 毎回取得することになるので「ない」とする
 */
export async function modelsCached(): Promise<boolean> {
  const cache = await openCache();
  if (!cache) return false;
  const hits = await Promise.all(MODEL_URLS.map((u) => cache.match(u)));
  return hits.every(Boolean);
}

/**
 * まだキャッシュにないものを取得してキャッシュに入れる。進み具合は、受け取ったバイト数で知らせる
 * （大きさが分からないものがあれば total は null）
 */
export async function downloadModels(onProgress: (p: DownloadProgress) => void): Promise<void> {
  const cache = await openCache();
  const missing = (await Promise.all(MODEL_URLS.map(async (u) => ((await cache?.match(u)) ? null : u)))).filter((u): u is string => u !== null);
  const load = createCachedLoader(OCR_CACHE);
  const loaded = new Map<string, number>();
  const totals = new Map<string, number>();
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  const report = () => onProgress({ done: sum(loaded), total: missing.every((u) => totals.has(u)) ? sum(totals) : null });
  report();
  await Promise.all(
    missing.map((url) =>
      load(url, (p) => {
        loaded.set(url, p.loaded);
        if (p.total) totals.set(url, p.total);
        report();
      }).catch(() => {
        throw analysisError("ocrModel");
      }),
    ),
  );
}
