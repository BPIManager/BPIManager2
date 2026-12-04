/// <reference lib="webworker" />
import { createCachedLoader } from "@bpim/ocr";
import { startOcrWorker } from "@bpim/ocr/worker";
import { OCR_CACHE, ORT_DIST, ORT_WASM } from "./models";

// ランタイムとモデルは、ページの側で取得したもの（同じ Cache Storage）を使う。
// 1080p の画面の小さな文字（10px 前後）も拾えるよう、検出の縮小を抑える
startOcrWorker({ runtime: ORT_WASM, wasmPaths: ORT_DIST, loadAsset: createCachedLoader(OCR_CACHE), maxSideLength: 1920 });
