/// <reference lib="webworker" />
import { ALL_FORMATS, BlobSource, Input, VideoSampleSink, type InputVideoTrack, type VideoSample } from "mediabunny";
import digitsJson from "@/constants/videoAnalysis/digits.json";
import { decodeTemplates, PanelReader, readPanel } from "@/lib/videoAnalysis/judge/digits";
import { laneBits } from "@/lib/videoAnalysis/lanes/band";
import { findBga, MOTION_H, MOTION_W, MotionMap } from "@/lib/videoAnalysis/layout/bga";
import { findPanelNudge, NUDGE_RANGE } from "@/lib/videoAnalysis/layout/refine";
import type { Layout, LayoutTransform, PanelVariant, Profile, ProfileId } from "@/types/videoAnalysis/layout";
import type { PanelReading } from "@/types/videoAnalysis/judge";
import type { GrayImage, ProbeResult, Rect, ScanMessage, ScanRequest, ScanResult } from "@/types/videoAnalysis/video";
import { toGray } from "./gray";
import { LumaReader } from "./luma";
import { Thumbnailer } from "./thumbnail";
import { bandsAt, PANEL_VARIANTS, PROFILES, probeLayout } from "./profiles";
import { findJudgeLine, findLaneTop, judgeLineArea } from "@/lib/videoAnalysis/layout/judgeLine";
import { analysisError } from "@/lib/videoAnalysis/errors";

const templates = decodeTemplates(digitsJson as Record<string, string[]>);
/** 配置を調べるフレーム（曲の長さに対する位置）。曲の途中なら、判定表や曲名が出ている */
const PROBE_AT = [0.4, 0.6];
/** 動きの大きさは、このフレームおきに測る */
const MOTION_EVERY = 4;

const post = (m: ScanMessage) => self.postMessage(m);

async function open(file: File): Promise<InputVideoTrack> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw analysisError("noVideoTrack");
  if (!(await track.canDecode())) throw analysisError("codecUnsupported");
  return track;
}

/** 曲の途中のフレームを、そのままの大きさで取り出す */
async function probe(file: File): Promise<ProbeResult> {
  const track = await open(file);
  const durationMs = (await track.computeDuration()) * 1000;
  const width = track.displayWidth;
  const height = track.displayHeight;
  const c = new OffscreenCanvas(width, height);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const sink = new VideoSampleSink(track);
  const frames: ImageData[] = [];
  for (const p of PROBE_AT) {
    const s = await sink.getSample((durationMs / 1000) * p);
    if (!s) continue;
    s.draw(ctx, 0, 0, width, height);
    s.close();
    frames.push(ctx.getImageData(0, 0, width, height));
  }
  return { width, height, durationMs, frames };
}

/** 基準の座標の枠を、動画の画素の枠にする */
const toVideo = (r: Rect, t: LayoutTransform, dx = 0, dy = 0) => ({ x: (r.x + dx) * t.s + t.dx, y: (r.y + dy) * t.s + t.dy, w: r.w * t.s, h: r.h * t.s });

/** 「JUDGE」の文字が見つからないときの、プレーサイドごとの既定の位置（基準の座標） */
const DEFAULT_JUDGE: Record<ProfileId, { x: number; y: number }> = { "1p-stream": { x: 1061, y: 939.5 }, "1p-standard": { x: 1061, y: 939.5 }, "2p-standard": { x: 1311, y: 942 } };

/**
 * 判定表の並び（FAST/SLOW が右か左か）と位置を決める。「JUDGE」の文字から見た位置を出発点に、
 * 左の文字（PG: GR: …）の見本と曲の途中の数フレームを照らし合わせて位置を合わせる。
 * 左の文字はどちらの並びでも同じなので、並びは、その位置で読んだ数字が FAST + SLOW = GR + GD を満たすフレームの多い方にする
 */
async function locatePanel(sink: VideoSampleSink, t: LayoutTransform, durationMs: number, judge: { x: number; y: number }): Promise<{ variant: PanelVariant; x: number; y: number }> {
  const frames = [];
  for (const p of [0.4, 0.5, 0.6, 0.7]) {
    const s = await sink.getSample((durationMs / 1000) * p);
    if (s) frames.push(s);
  }
  let best = { variant: PANEL_VARIANTS["fs-right"], x: judge.x - 71, y: judge.y - 24.5, playing: -1, error: Infinity };
  for (const v of Object.values(PANEL_VARIANTS)) {
    const x0 = Math.round(judge.x + v.fromJudge.x);
    const y0 = Math.round(judge.y + v.fromJudge.y);
    const area: Rect = { x: x0 - NUDGE_RANGE, y: y0 - NUDGE_RANGE, w: v.w + 2 * NUDGE_RANGE, h: v.h + 2 * NUDGE_RANGE };
    const c = new OffscreenCanvas(area.w, area.h);
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    let cand = { x: x0, y: y0, error: Infinity };
    let playing = 0;
    for (const s of frames) {
      const a = toVideo(area, t);
      s.draw(ctx, a.x, a.y, a.w, a.h, 0, 0, area.w, area.h);
      const gray = toGray(ctx.getImageData(0, 0, area.w, area.h).data, area.w, 0, 0, area.w, area.h);
      const r = findPanelNudge(gray, v.id);
      if (isPlaying(readPanel(crop(gray, NUDGE_RANGE + r.x, NUDGE_RANGE + r.y, v.w, v.h), templates, v.fields))) playing++;
      if (r.error < cand.error) cand = { x: x0 + r.x, y: y0 + r.y, error: r.error };
    }
    if (playing > best.playing || (playing === best.playing && cand.error < best.error)) best = { variant: v, ...cand, playing };
  }
  for (const s of frames) s.close();
  return best;
}

/** 判定ラインの高さ（基準の座標）を、曲の途中の数フレームの赤い横線から求める */
async function locateJudgeLine(sink: VideoSampleSink, t: LayoutTransform, durationMs: number, p: Profile): Promise<number | null> {
  const area = judgeLineArea(p);
  const c = new OffscreenCanvas(area.w, area.h);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const a = toVideo(area, t);
  const frames: ImageData[] = [];
  for (const q of [0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
    const s = await sink.getSample((durationMs / 1000) * q);
    if (!s) continue;
    s.draw(ctx, a.x, a.y, a.w, a.h, 0, 0, area.w, area.h);
    s.close();
    frames.push(ctx.getImageData(0, 0, area.w, area.h));
  }
  return findJudgeLine(frames);
}

/** グレースケール画像の一部を切り出す */
function crop(img: GrayImage, x: number, y: number, w: number, h: number): GrayImage {
  const data = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) data.set(img.data.subarray((y + j) * img.width + x, (y + j) * img.width + x + w), j * w);
  return { width: w, height: h, data };
}

async function scan(file: File, profileId: ProfileId, t: LayoutTransform, judge: { x: number; y: number } | null, detected: boolean): Promise<ScanResult> {
  const profile = PROFILES[profileId];
  const track = await open(file);
  const width = track.displayWidth;
  const height = track.displayHeight;
  const durationMs = (await track.computeDuration()) * 1000;
  const rate = (await track.computePacketStats(120)).averagePacketRate;
  const total = Math.round((durationMs / 1000) * rate);
  const sink = new VideoSampleSink(track);
  const panel = await locatePanel(sink, t, durationMs, judge ?? DEFAULT_JUDGE[profileId]);
  const PANEL: Rect = { x: panel.x, y: panel.y, w: panel.variant.w, h: panel.variant.h };
  const PROBE = probeLayout(profile, panel.variant);
  const judgeLineY = (await locateJudgeLine(sink, t, durationMs, profile)) ?? profile.judgeLineY;
  const { a: BAND_A, b: BAND_B } = bandsAt(profile, judgeLineY);

  const probeC = new OffscreenCanvas(PROBE.w, PROBE.h);
  const ctx = probeC.getContext("2d", { willReadFrequently: true })!;
  // 縮小は GPU で済ませ、小さくなった画素だけを読み戻す（willReadFrequently にすると、フレーム全体を CPU で縮小することになる）
  const motionC = new OffscreenCanvas(MOTION_W, MOTION_H);
  const mctx = motionC.getContext("2d")!;
  // 写し先の作業領域は読み手ごとに持つので、3 か所を同時に読める
  const luma = { panel: new LumaReader(), a: new LumaReader(), b: new LumaReader() };
  const reader = new PanelReader(templates, panel.variant.fields);
  let direct: boolean | null = null;
  const motion = new MotionMap();
  const src = { panel: toVideo(PANEL, t), a: toVideo(BAND_A, t), b: toVideo(BAND_B, t) };

  const frameMs: number[] = [];
  const panels: PanelReading[] = [];
  const bandA: number[] = [];
  const bandB: number[] = [];
  let i = 0;
  const thumbs = new Thumbnailer();
  for await (const sample of sink.samples()) {
    try {
      direct ??= LumaReader.supports(sample);
      const [panelGray, grayA, grayB] = direct
        ? await Promise.all([luma.panel.read(sample, src.panel, PANEL.w, PANEL.h), luma.a.read(sample, src.a, BAND_A.w, BAND_A.h), luma.b.read(sample, src.b, BAND_B.w, BAND_B.h)])
        : readViaCanvas(sample, ctx, src, PROBE, PANEL, profile.band);
      const reading = reader.read(panelGray);
      panels.push(reading);
      bandA.push(laneBits(grayA, profile.lanes, BAND_A.x));
      bandB.push(laneBits(grayB, profile.lanes, BAND_B.x));
      frameMs.push(sample.timestamp * 1000);
      if (i % 30 === 29) thumbs.capture(sample);
      // 曲を選ぶ画面やリザルトでは画面全体が動くので、プレー中（判定表が読める）フレームだけで測る
      if (i % MOTION_EVERY === 0 && isPlaying(reading)) {
        sample.draw(mctx, 0, 0, MOTION_W, MOTION_H);
        motion.add(mctx.getImageData(0, 0, MOTION_W, MOTION_H).data);
      }
    } finally {
      sample.close();
    }
    i++;
    if (i % 30 === 0) {
      const thumb = thumbs.take();
      self.postMessage({ type: "progress", done: i, total, thumb } satisfies ScanMessage, thumb ? [thumb] : []);
    }
  }
  const std = motion.std();
  return {
    width,
    height,
    durationMs,
    layout: {
      profile: profileId,
      transform: t,
      panel: { variant: panel.variant.id, x: panel.x, y: panel.y },
      bga: findBga(std, t, width, height, [lanesRect(profile), PANEL]),
      judgeLineY,
      laneTopY: findLaneTop(std, profile, t, width, height, judgeLineY),
      detected,
    } satisfies Layout,
    frameMs: Float64Array.from(frameMs),
    panels,
    bandA: Uint8Array.from(bandA),
    bandB: Uint8Array.from(bandB),
  };
}

/** 判定表がそろって読め、FAST + SLOW = GR + GD が成り立つ（＝プレー中の画面） */
const isPlaying = (r: PanelReading) => r.gr !== null && r.gd !== null && r.fast !== null && r.slow !== null && r.pg !== null && r.fast + r.slow === r.gr + r.gd;

/** レーンのある範囲（BGA を探すときに除く） */
const lanesRect = (p: Profile): Rect => {
  const xs = p.lanes.flat();
  return { x: Math.min(...xs) - 20, y: 0, w: Math.max(...xs) - Math.min(...xs) + 40, h: 1080 };
};

/** 明るさのまま読めないフレームは、判定表と 2 本の帯を基準の縮尺で作業用キャンバスに並べて描き、グレーに直す */
function readViaCanvas(sample: VideoSample, ctx: OffscreenCanvasRenderingContext2D, src: Record<"panel" | "a" | "b", Rect>, PROBE: ReturnType<typeof probeLayout>, PANEL: Rect, band: Profile["band"]) {
  sample.draw(ctx, src.panel.x, src.panel.y, src.panel.w, src.panel.h, PROBE.panel.x, PROBE.panel.y, PANEL.w, PANEL.h);
  sample.draw(ctx, src.a.x, src.a.y, src.a.w, src.a.h, PROBE.bandA.x, PROBE.bandA.y, band.w, band.h);
  sample.draw(ctx, src.b.x, src.b.y, src.b.w, src.b.h, PROBE.bandB.x, PROBE.bandB.y, band.w, band.h);
  const px = ctx.getImageData(0, 0, PROBE.w, PROBE.h).data;
  return [
    toGray(px, PROBE.w, PROBE.panel.x, PROBE.panel.y, PANEL.w, PANEL.h),
    toGray(px, PROBE.w, PROBE.bandA.x, PROBE.bandA.y, band.w, band.h),
    toGray(px, PROBE.w, PROBE.bandB.x, PROBE.bandB.y, band.w, band.h),
  ] as const;
}

self.onmessage = async (e: MessageEvent<ScanRequest>) => {
  try {
    const m = e.data;
    if (m.type === "probe") post({ type: "probe", result: await probe(m.file) });
    else post({ type: "done", result: await scan(m.file, m.profile, m.transform, m.judge, m.detected) });
  } catch (err) {
    post({ type: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
