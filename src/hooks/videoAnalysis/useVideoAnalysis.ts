import { useCallback, useRef, useState } from "react";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type { PlaybackState, Side } from "@/types/videoAnalysis/playback";
import { fetchTitles } from "@/lib/videoAnalysis/chart/fetch";
import { identifySong } from "@/lib/videoAnalysis/title/identify";
import { buildResult, judgedNotes } from "@/lib/videoAnalysis/playback/build";
import { readLayout } from "@/lib/videoAnalysis/playback/layout";
import { loadChart, resolveChart } from "@/lib/videoAnalysis/playback/resolve";
import { runProbe, runScan } from "@/lib/videoAnalysis/playback/workers";
import { defaultTransform, profileOfSide } from "@/lib/videoAnalysis/layout/fit";
import { analysisError } from "@/lib/videoAnalysis/errors";

const INITIAL: PlaybackState = { stage: "idle", file: null, progress: null, side: null, preview: null, scan: null, candidates: [], result: null, error: null };

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * 動画 1 本の解析の流れ: 画面の配置と曲名を OCR → プレーサイドを確かめてもらう → 動画を読む →
 * textage の譜面を特定 → ノーツごとの判定と配置を決める。
 * 譜面は、候補のうちノーツ数が判定済みのノーツ数と一致するものを選ぶ
 */
export function useVideoAnalysis() {
  const [state, setState] = useState<PlaybackState>(INITIAL);
  // 途中で別の動画を選んだら、古い解析の結果は捨てる
  const run = useRef(0);
  // プレーサイドの確認を待っている間、続きを再開する関数
  const confirmRef = useRef<((side: Side) => void) | null>(null);

  const start = useCallback(async (file: File) => {
    const id = ++run.current;
    const patch = (p: Partial<PlaybackState>) => run.current === id && setState((s) => ({ ...s, ...p }));
    setState({ ...INITIAL, stage: "layout", file });
    try {
      const probe = await runProbe(file);
      const [layout, songs] = await Promise.all([readLayout(probe), fetchTitles()]);
      const candidates = identifySong(layout.clues, songs);
      const preview = probe.frames[0] ? await createImageBitmap(probe.frames[0], { resizeWidth: 640, resizeHeight: 360 }) : null;
      patch({ candidates, side: layout.side, preview, stage: "confirm" });
      const side = await new Promise<Side>((resolve) => (confirmRef.current = resolve));
      if (run.current !== id) return;
      patch({ stage: "scan" });
      // 確認でプレーサイドを直されたら、そのサイドの既定の配置で読む
      const fixed = side === layout.side ? layout : { ...layout, profile: profileOfSide(side), transform: defaultTransform(probe.width), judge: null, detected: false };
      const scan = await runScan(file, fixed.profile, fixed.transform, fixed.judge, fixed.detected, (progress) => patch({ progress }));
      patch({ scan, stage: "chart" });
      const judged = judgedNotes(scan);
      const found = await resolveChart(candidates, judged);
      if (!found) throw analysisError("chartNotFound", judged);
      patch({ stage: "analyze" });
      patch({ result: buildResult(scan, found.ref, found.chart), stage: "ready" });
    } catch (e) {
      patch({ stage: "error", error: message(e) });
    }
  }, []);

  /** 判別したプレーサイドを確かめて（または直して）、続きを始める */
  const confirmSide = useCallback((side: Side) => {
    confirmRef.current?.(side);
    confirmRef.current = null;
  }, []);

  /** 候補から譜面を選び直す（動画は読み直さない） */
  const choose = useCallback(
    async (ref: ChartRef) => {
      const scan = state.scan;
      if (!scan) return;
      const id = run.current;
      setState((s) => ({ ...s, stage: "analyze", error: null }));
      try {
        const loaded = await loadChart(ref);
        const result = buildResult(scan, loaded.ref, loaded.chart);
        if (run.current === id) setState((s) => ({ ...s, result, stage: "ready" }));
      } catch (e) {
        if (run.current === id) setState((s) => ({ ...s, stage: "error", error: message(e) }));
      }
    },
    [state.scan],
  );

  const reset = useCallback(() => {
    run.current++;
    confirmRef.current = null;
    setState(INITIAL);
  }, []);

  return { state, start, confirmSide, choose, reset };
}
