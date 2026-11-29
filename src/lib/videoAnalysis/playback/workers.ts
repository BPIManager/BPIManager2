import type { ExportMessage, ExportRequest } from "@/types/videoAnalysis/export";
import type { LayoutTransform, OcrBox, ProfileId } from "@/types/videoAnalysis/layout";
import type { OcrMessage } from "@/types/videoAnalysis/title";
import type { ProbeResult, ScanMessage, ScanRequest, ScanResult } from "@/types/videoAnalysis/video";
import type { Progress } from "@/types/videoAnalysis/playback";
import { analysisError } from "@/lib/videoAnalysis/errors";

function scanWorker<T>(req: ScanRequest, onProgress: (p: Progress) => void, pick: (m: ScanMessage) => T | undefined): Promise<T> {
  const w = new Worker(new URL("../video/scan.worker.ts", import.meta.url), { type: "module" });
  return new Promise<T>((resolve, reject) => {
    w.onmessage = (e: MessageEvent<ScanMessage>) => {
      const m = e.data;
      if (m.type === "progress") onProgress({ done: m.done, total: m.total, thumb: m.thumb ?? null });
      else if (m.type === "error") reject(new Error(m.message));
      else {
        const v = pick(m);
        if (v !== undefined) resolve(v);
      }
    };
    w.onerror = (e) => reject(new Error(e.message));
    w.postMessage(req);
  }).finally(() => w.terminate());
}

/** 配置を調べるため、曲の途中のフレームを取り出す（Worker） */
export const runProbe = (file: File): Promise<ProbeResult> => scanWorker({ type: "probe", file }, () => undefined, (m) => (m.type === "probe" ? m.result : undefined));

/** 特定した配置で、動画を 1 回通して読む（Worker） */
export const runScan = (
  file: File,
  profile: ProfileId,
  transform: LayoutTransform,
  judge: { x: number; y: number } | null,
  detected: boolean,
  onProgress: (p: Progress) => void,
): Promise<ScanResult> => scanWorker({ type: "scan", file, profile, transform, judge, detected }, onProgress, (m) => (m.type === "done" ? m.result : undefined));

/** フレーム全体を OCR する（Worker）。モデルの読み込みに数秒かかる */
export function readFrames(images: ImageData[]): Promise<OcrBox[][]> {
  const w = new Worker(new URL("../title/ocr.worker.ts", import.meta.url), { type: "module" });
  return new Promise<OcrBox[][]>((resolve, reject) => {
    w.onmessage = (e: MessageEvent<OcrMessage>) => (e.data.type === "done" ? resolve(e.data.boxes) : reject(new Error(e.data.message)));
    w.onerror = (e) => reject(new Error(e.message));
    w.postMessage({ images });
  }).finally(() => w.terminate());
}

/** 印とハンドクラップを付けた動画（またはミス集）を書き出す（Worker） */
export function runExport(req: ExportRequest, onProgress: (p: Progress) => void): { promise: Promise<Blob>; cancel: () => void } {
  const w = new Worker(new URL("../export/export.worker.ts", import.meta.url), { type: "module" });
  let reject: (e: Error) => void = () => undefined;
  const promise = new Promise<Blob>((res, rej) => {
    reject = rej;
    w.onmessage = (e: MessageEvent<ExportMessage>) => {
      const m = e.data;
      if (m.type === "progress") onProgress({ done: m.done, total: m.total, thumb: m.thumb ?? null });
      else if (m.type === "done") res(m.blob);
      else rej(new Error(m.message));
    };
    w.onerror = (e) => rej(new Error(e.message));
    w.postMessage(req);
  }).finally(() => w.terminate());
  return {
    promise,
    cancel: () => {
      w.terminate();
      reject(analysisError("cancelled"));
    },
  };
}
