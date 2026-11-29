/// <reference lib="webworker" />
// OCR のライブラリと同じ onnxruntime-web（既定の版。WebGPU にも対応）を使い、その設定を共有する
import * as ort from "onnxruntime-web";
import { PaddleOcrService } from "ppu-paddle-ocr/web";
import type { OcrBox } from "@/types/videoAnalysis/layout";
import type { OcrMessage, OcrRequest } from "@/types/videoAnalysis/title";
import { analysisError } from "@/lib/videoAnalysis/errors";

/**
 * ONNX Runtime の読み込み用スクリプトと WASM（JSEP 版）は、サイトには置かず、版を固定した CDN のパスから取る
 * （next.config.ts の CSP でこのパスだけを許可している。パッケージの版を上げたら両方を合わせる）
 */
const ORT_DIST = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
const ORT_WASM = `${ORT_DIST}ort-wasm-simd-threaded.jsep.wasm`;

/** PaddleOCR（PP-OCRv6 small・日本語を含む多言語）。ONNX 形式（WebGPU でも CPU でも読める） */
const HF = "https://huggingface.co/snowfluke/ppu-paddle-ocr-models/resolve/main";
const MODEL = {
  detection: `${HF}/detection/PP-OCRv6_small_det.onnx`,
  recognition: `${HF}/recognition/PP-OCRv6_small_rec.onnx`,
  charactersDictionary: `${HF}/recognition/ppocrv6_dict.txt`,
};

/** 一度取ったランタイムとモデルは、ブラウザの Cache Storage に置いて使い回す */
const CACHE = "video-analysis-ocr-v1";

async function cached(url: string): Promise<ArrayBuffer> {
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(url);
  if (hit) return hit.arrayBuffer();
  const res = await fetch(url);
  if (!res.ok) throw analysisError("ocrModel", res.status);
  await cache?.put(url, res.clone()).catch(() => undefined);
  return res.arrayBuffer();
}

async function hasWebGpu(): Promise<boolean> {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  if (!gpu) return false;
  try {
    return (await gpu.requestAdapter()) != null;
  } catch {
    return false;
  }
}

/** WebGPU は推論のセッションを 1 つずつしか作れない。ライブラリは検出と認識を同時に作るので、順に作るよう包む */
function serializeSessionCreation() {
  const proto = PaddleOcrService.prototype as unknown as { _createSession: (m: Uint8Array) => Promise<unknown> };
  const create = proto._createSession;
  let chain: Promise<unknown> = Promise.resolve();
  proto._createSession = function (this: unknown, m: Uint8Array) {
    const next = chain.then(() => create.call(this, m));
    chain = next.catch(() => undefined);
    return next;
  };
}
serializeSessionCreation();

let service: Promise<PaddleOcrService> | null = null;

/** WebGPU が使えれば WebGPU、なければ CPU（WASM）。WebGPU でセッションを作れなければ、ライブラリが CPU に切り替える */
function ensure(): Promise<PaddleOcrService> {
  service ??= (async () => {
    const [wasm, detection, recognition, dict] = await Promise.all([ORT_WASM, MODEL.detection, MODEL.recognition, MODEL.charactersDictionary].map(cached));
    ort.env.wasm.wasmPaths = ORT_DIST;
    ort.env.wasm.wasmBinary = wasm;
    const ep = (await hasWebGpu()) ? "webgpu" : "wasm";
    // 1080p の画面の小さな文字（10px 前後）も拾えるよう、検出の縮小を抑える
    const s = new PaddleOcrService({
      model: { detection: detection!, recognition: recognition!, charactersDictionary: dict! },
      session: { executionProviders: [ep] },
      detection: { maxSideLength: 1920 },
    });
    await s.initialize();
    return s;
  })();
  service.catch(() => (service = null));
  return service;
}

function toCanvas(image: ImageData): OffscreenCanvas {
  const c = new OffscreenCanvas(image.width, image.height);
  c.getContext("2d")!.putImageData(image, 0, 0);
  return c;
}

/** フレーム全体を読み、行ごとの文字と枠を返す */
async function read(image: ImageData): Promise<OcrBox[]> {
  const s = await ensure();
  const r = await s.recognize(toCanvas(image) as unknown as ArrayBuffer);
  return r.lines.flatMap((row) => row.map((it) => ({ text: it.text, x0: it.box.x, y0: it.box.y, x1: it.box.x + it.box.width, y1: it.box.y + it.box.height })));
}

self.onmessage = async (e: MessageEvent<OcrRequest>) => {
  const post = (m: OcrMessage) => self.postMessage(m);
  try {
    const boxes: OcrBox[][] = [];
    for (const img of e.data.images) boxes.push(await read(img));
    post({ type: "done", boxes });
  } catch (err) {
    post({ type: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
