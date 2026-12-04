import { useCallback, useRef, useState } from "react";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type { PlaybackState, Side } from "@/types/videoAnalysis/playback";
import { fetchTitles } from "@/lib/videoAnalysis/chart/fetch";
import { identifySong } from "@/lib/videoAnalysis/title/identify";
import { buildResult, judgedNotes } from "@/lib/videoAnalysis/playback/build";
import { findJudgePanel, readLayout } from "@/lib/videoAnalysis/playback/layout";
import { loadChart, resolveChart } from "@/lib/videoAnalysis/playback/resolve";
import { runProbe, runScan } from "@/lib/videoAnalysis/playback/workers";
import { defaultTransform, profileOfSide } from "@/lib/videoAnalysis/layout/fit";
import { analysisError } from "@/lib/videoAnalysis/errors";
import { downloadModels, modelsCached } from "@/lib/videoAnalysis/title/models";
import { deviceId, getStatsConsent, setStatsConsent } from "@/lib/videoAnalysis/share/consent";
import { canShare, shareAnalysis } from "@/lib/videoAnalysis/share/upload";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";

const INITIAL: PlaybackState = { stage: "idle", file: null, progress: null, side: null, preview: null, scan: null, candidates: [], result: null, error: null, failure: null, ask: null, share: null };

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * 動画 1 本の解析の流れ: （初めてなら）統計への協力と、曲名の読み取りに使うモデルの取得を確かめる → 画面の配置と曲名を OCR → プレーサイドを確かめてもらう → 動画を読む →
 * textage の譜面を特定 → ノーツごとの判定と配置を決める。
 * 譜面は、候補のうちノーツ数が判定済みのノーツ数と一致するものを選ぶ。
 * 統計への協力に同意していれば、結果が出たあとに元の動画と解析結果を送る（解析の画面は止めない）
 */
export function useVideoAnalysis() {
  const [state, setState] = useState<PlaybackState>(INITIAL);
  // 途中で別の動画を選んだら、古い解析の結果は捨てる
  const run = useRef(0);
  // プレーサイドの確認を待っている間、続きを再開する関数
  const confirmRef = useRef<((side: Side) => void) | null>(null);
  // 統計への協力・モデルの取得の確認を待っている間、続きを再開する関数（閉じただけなら null）
  const askRef = useRef<((answer: boolean | null) => void) | null>(null);
  // 送ったのはどの解析か（譜面を選び直しても、同じ動画は 1 回だけ送る）
  const sharedRef = useRef(0);

  /** 同意していて送れる動画なら、元の動画と解析結果を送る。待たない（失敗しても解析には影響しない） */
  const shareOnce = useCallback((id: number, file: File, scan: ScanResult, result: PlaybackResult) => {
    if (sharedRef.current === id || getStatsConsent() !== true || !canShare(file)) return;
    sharedRef.current = id;
    const patch = (share: PlaybackState["share"]) => run.current === id && setState((s) => ({ ...s, share }));
    patch({ status: "sending", sent: 0, total: file.size });
    shareAnalysis(file, scan, result, deviceId(), (sent, total) => patch({ status: "sending", sent, total })).then(
      () => patch({ status: "done" }),
      () => patch({ status: "error" }),
    );
  }, []);

  const start = useCallback(async (file: File) => {
    const id = ++run.current;
    const patch = (p: Partial<PlaybackState>) => run.current === id && setState((s) => ({ ...s, ...p }));
    setState({ ...INITIAL, stage: "layout", file });
    const ask = (q: PlaybackState["ask"]) => {
      patch({ ask: q });
      return new Promise<boolean | null>((resolve) => (askRef.current = resolve));
    };
    let scanned = false;
    try {
      // 統計への協力は、まだ聞いていなければ最初に聞く（閉じただけなら、今回は送らず次にまた聞く）
      if (getStatsConsent() === null) {
        const agree = await ask({ kind: "stats" });
        if (run.current !== id) return;
        if (agree !== null) setStatsConsent(agree);
        patch({ ask: null });
      }
      // 曲名の読み取りに使うモデルがなければ、取得してよいか聞き、取得する間は進み具合を出す
      if (!(await modelsCached())) {
        const ok = await ask({ kind: "model", progress: null });
        if (run.current !== id) return;
        if (!ok) {
          setState(INITIAL);
          return;
        }
        await downloadModels((progress) => patch({ ask: { kind: "model", progress } }));
        patch({ ask: null });
      }
      const probe = await runProbe(file);
      const [read, songs] = await Promise.all([readLayout(probe), fetchTitles()]);
      // 判定表が映っていない動画（判定の内訳を出さずに録画したもの）は読めないので、通して読む前に止める。
      // 見つかったら、その配置で読む（OCR の目印を読み違えて配置がずれていたら、ここで直る）
      const panel = findJudgePanel(probe, read);
      if (!panel) throw analysisError("noJudgePanel");
      // OCR でサイドを判別できなくても、判定表が片方のサイドの画面にしかない所で見つかれば、そのサイドとする
      const foundSide = read.side ?? panel.side;
      const layout = { ...read, transform: panel.transform, judge: panel.judge, side: foundSide, profile: !read.side && foundSide ? profileOfSide(foundSide) : read.profile };
      const candidates = identifySong(layout.clues, songs);
      const preview = probe.frames[0] ? await createImageBitmap(probe.frames[0], { resizeWidth: 640, resizeHeight: 360 }) : null;
      patch({ candidates, side: layout.side, preview, stage: "confirm" });
      const side = await new Promise<Side>((resolve) => (confirmRef.current = resolve));
      if (run.current !== id) return;
      patch({ stage: "scan" });
      // 確認でプレーサイドを直されたら、そのサイドの既定の配置で読む。判別できず選んでもらったときは、見つけた判定表の位置はそのまま使う
      const fixed =
        side === layout.side
          ? layout
          : layout.side === null
            ? { ...layout, profile: profileOfSide(side) }
            : { ...layout, profile: profileOfSide(side), transform: defaultTransform(probe.width), judge: null, detected: false };
      const scan = await runScan(file, fixed.profile, fixed.transform, fixed.judge, fixed.detected, (progress) => patch({ progress }));
      scanned = true;
      patch({ scan, stage: "chart" });
      const judged = judgedNotes(scan);
      const found = await resolveChart(candidates, judged);
      if (!found) throw analysisError("chartNotFound", judged);
      patch({ stage: "analyze" });
      const result = buildResult(scan, found.ref, found.chart);
      patch({ result, stage: "ready" });
      if (run.current === id) shareOnce(id, file, scan, result);
    } catch (e) {
      // 動画を読めていれば、譜面を選んでもらって続けられる。読めなければ最初の画面に戻して、理由をモーダルで出す
      if (scanned) patch({ stage: "error", error: message(e), ask: null });
      else if (run.current === id) setState({ ...INITIAL, failure: { message: message(e), fileName: file.name } });
    }
  }, [shareOnce]);

  /** 統計への協力・モデルの取得の確認に答える（null は、答えずに閉じた） */
  const answer = useCallback((value: boolean | null) => {
    askRef.current?.(value);
    askRef.current = null;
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
        if (run.current !== id) return;
        setState((s) => ({ ...s, result, stage: "ready" }));
        // 譜面が見つからず選んでもらったときは、ここで初めて結果が出る
        if (state.file) shareOnce(id, state.file, scan, result);
      } catch (e) {
        if (run.current === id) setState((s) => ({ ...s, stage: "error", error: message(e) }));
      }
    },
    [state.scan, state.file, shareOnce],
  );

  const reset = useCallback(() => {
    run.current++;
    confirmRef.current = null;
    askRef.current = null;
    setState(INITIAL);
  }, []);

  /** 読み込みに失敗したときのモーダルを閉じる */
  const dismissFailure = useCallback(() => setState((s) => ({ ...s, failure: null })), []);

  return { state, start, confirmSide, answer, choose, reset, dismissFailure };
}
