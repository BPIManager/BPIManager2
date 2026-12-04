import { useCallback, useEffect, useRef, useState } from "react";
import type { ClipOptions, ExportOptions } from "@/types/videoAnalysis/export";
import type { PlaybackResult, Progress } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";
import { buildScene, planClaps } from "@/lib/videoAnalysis/export/plan";
import { runExport } from "@/lib/videoAnalysis/playback/workers";
import { useOverlayText } from "./useOverlayText";

export type ExportState =
  | { status: "idle" }
  | { status: "running"; progress: Progress | null }
  | { status: "done"; url: string; name: string; size: number }
  | { status: "error"; message: string };

/** 書き出したファイルの名前（元の名前に -marked / -misses を付ける） */
const outName = (file: File, suffix: string) => file.name.replace(/(\.[^.]+)?$/, `-${suffix}.mp4`);

/** 印とハンドクラップを付けた動画、またはミス集の書き出し。書き出した動画は、ページ内の URL（blob:）で見る・保存する */
export function useExportVideo(file: File, scan: ScanResult, result: PlaybackResult) {
  const [state, setState] = useState<ExportState>({ status: "idle" });
  const cancelRef = useRef<(() => void) | null>(null);
  // 画面を離れたあとに終わった書き出しは、結果を使わない（blob: の URL を作ると解放されずに残る）
  const alive = useRef(true);
  const text = useOverlayText();

  // 書き出し中に画面を離れたら、書き出しを止める
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      cancelRef.current?.();
    };
  }, []);

  // 前に書き出した動画の URL は、作り直したとき・画面を離れたときに解放する
  useEffect(() => {
    if (state.status !== "done") return;
    const url = state.url;
    return () => URL.revokeObjectURL(url);
  }, [state]);

  const start = useCallback(
    async (options: ExportOptions, clip: ClipOptions | null) => {
      const scene = buildScene(result, scan, options, text);
      const claps = planClaps(scene);
      const req = clip ? { kind: "clips" as const, file, scene, claps, options, clip } : { kind: "full" as const, file, scene, claps, options };
      const job = runExport(req, (progress) => setState({ status: "running", progress }));
      cancelRef.current = job.cancel;
      setState({ status: "running", progress: null });
      try {
        const blob = await job.promise;
        if (!alive.current) return;
        setState({ status: "done", url: URL.createObjectURL(blob), name: outName(file, clip ? "misses" : "marked"), size: blob.size });
      } catch (e) {
        if (!alive.current) return;
        setState({ status: "error", message: e instanceof Error ? e.message : String(e) });
      } finally {
        cancelRef.current = null;
      }
    },
    [file, scan, result, text],
  );

  const cancel = useCallback(() => cancelRef.current?.(), []);

  return { state, start, cancel };
}
