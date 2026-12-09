/// <reference lib="webworker" />
import {
  ALL_FORMATS,
  AudioSample,
  AudioSampleSink,
  AudioSampleSource,
  BlobSource,
  BufferTarget,
  CanvasSource,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  VideoSampleSink,
  type VideoSample,
} from "mediabunny";
import type { ExportMessage, ExportRequest } from "@/types/videoAnalysis/export";
import { createClapMixer } from "./claps";
import { drawCaption, planClips } from "./clips";
import { drawScene } from "./overlay";
import { Thumbnailer } from "@/lib/videoAnalysis/video/thumbnail";
import { analysisError } from "@/lib/videoAnalysis/errors";
import { chooseAudioEncoding, chooseVideoEncoding } from "./encoding";

const post = (m: ExportMessage) => self.postMessage(m);

/** 30 フレームごとに、処理したフレーム数と縮小画像を送る */
function reporter(total: number) {
  const thumbs = new Thumbnailer();
  let done = 0;
  return (canvas: OffscreenCanvas) => {
    done++;
    if (done % 30 !== 0) return;
    thumbs.capture(canvas);
    const thumb = thumbs.take();
    self.postMessage({ type: "progress", ratio: Math.min(done / total, 1), done, total, thumb } satisfies ExportMessage, thumb ? [thumb] : []);
  };
}

/** 動画の総フレーム数の見積もり（長さ × 平均のフレームレート） */
async function frameCount(input: Input, fromMs = 0, toMs?: number): Promise<number> {
  const track = await input.getPrimaryVideoTrack();
  if (!track) return 1;
  const duration = (await track.computeDuration()) * 1000;
  const rate = (await track.computePacketStats(120)).averagePacketRate;
  return Math.max(1, Math.round((((toMs ?? duration) - fromMs) / 1000) * rate));
}

/** 音声の 1 塊を f32-planar で取り出し、ハンドクラップを足す */
function mixed(sample: AudioSample, mix: ReturnType<typeof createClapMixer> | null): Float32Array {
  const n = sample.numberOfFrames;
  const ch = sample.numberOfChannels;
  const data = new Float32Array(n * ch);
  const from = Math.round(sample.timestamp * sample.sampleRate);
  for (let c = 0; c < ch; c++) {
    const plane = data.subarray(c * n, (c + 1) * n);
    sample.copyTo(plane, { planeIndex: c, format: "f32-planar" });
    mix?.(plane, from);
  }
  return data;
}

/** 動画全体に印を重ね、ハンドクラップを足す（音声は元の速さのまま） */
async function full(req: Extract<ExportRequest, { kind: "full" }>): Promise<Blob> {
  const { file, scene, claps, options } = req;
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const vtrack = await input.getPrimaryVideoTrack();
  if (!vtrack) throw analysisError("noVideoTrack");
  // 符号化を GPU でできるときだけ、復号も GPU を優先する
  const encoding = await chooseVideoEncoding(await vtrack.getDisplayWidth(), await vtrack.getDisplayHeight());
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  let canvas: OffscreenCanvas | null = null;
  let ctx: OffscreenCanvasRenderingContext2D | null = null;
  let mix: ReturnType<typeof createClapMixer> | null = null;
  const report = reporter(await frameCount(input));
  const conversion = await Conversion.init({
    input,
    output,
    video: {
      forceTranscode: true,
      bitrate: QUALITY_HIGH,
      ...encoding,
      process: (sample: VideoSample) => {
        if (!canvas) {
          canvas = new OffscreenCanvas(sample.displayWidth, sample.displayHeight);
          ctx = canvas.getContext("2d")!;
        }
        sample.draw(ctx!, 0, 0, canvas.width, canvas.height);
        drawScene(ctx!, scene, sample.timestamp * 1000);
        report(canvas);
        return canvas;
      },
    },
    audio: options.claps
      ? {
          forceTranscode: true,
          process: (sample: AudioSample) => {
            mix ??= createClapMixer(claps, sample.sampleRate, options.clapVolume, options.clapOffsetMs);
            const data = mixed(sample, mix);
            return new AudioSample({ data, format: "f32-planar", numberOfChannels: sample.numberOfChannels, sampleRate: sample.sampleRate, timestamp: sample.timestamp });
          },
        }
      : undefined,
  });
  if (!conversion.isValid) throw analysisError("exportInvalid", conversion.discardedTracks.map((d) => d.reason).join(", "));
  await conversion.execute();
  return new Blob([target.buffer!], { type: "video/mp4" });
}

/** 音を rate 倍速にする（線形補間で引き伸ばす。音程も下がる） */
function stretch(data: Float32Array, frames: number, channels: number, rate: number): { data: Float32Array; frames: number } {
  const out = Math.floor(frames / rate);
  const res = new Float32Array(out * channels);
  for (let c = 0; c < channels; c++)
    for (let i = 0; i < out; i++) {
      const p = i * rate;
      const k = Math.floor(p);
      const f = p - k;
      const a = data[c * frames + k]!;
      const b = data[c * frames + Math.min(k + 1, frames - 1)]!;
      res[c * out + i] = a + (b - a) * f;
    }
  return { data: res, frames: out };
}

/** ミス集: ミスの前後だけを切り出し、ゆっくり再生にして、字幕を付けてつなぐ */
async function clips(req: Extract<ExportRequest, { kind: "clips" }>): Promise<Blob> {
  const { file, scene, claps, options, clip } = req;
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const vtrack = await input.getPrimaryVideoTrack();
  if (!vtrack) throw analysisError("noVideoTrack");
  const atrack = await input.getPrimaryAudioTrack();
  const durationMs = (await vtrack.computeDuration()) * 1000;
  const ranges = planClips(scene, clip, durationMs);
  if (ranges.length === 0) throw analysisError("noMisses");

  const canvas = new OffscreenCanvas(vtrack.displayWidth, vtrack.displayHeight);
  const ctx = canvas.getContext("2d")!;
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const video = new CanvasSource(canvas, { ...(await chooseVideoEncoding(canvas.width, canvas.height)), bitrate: QUALITY_HIGH });
  output.addVideoTrack(video);
  const audioEncoding = atrack ? await chooseAudioEncoding(await atrack.getNumberOfChannels(), await atrack.getSampleRate()) : null;
  const audio = audioEncoding ? new AudioSampleSource({ ...audioEncoding, bitrate: 128_000 }) : null;
  if (audio) output.addAudioTrack(audio);
  await output.start();

  const vsink = new VideoSampleSink(vtrack);
  const asink = atrack ? new AudioSampleSink(atrack) : null;
  const totalMs = ranges.reduce((s, r) => s + r.endMs - r.startMs, 0);
  const report = reporter(Math.round((totalMs / 1000) * (await vtrack.computePacketStats(120)).averagePacketRate));
  let cursor = 0;
  for (const [i, r] of ranges.entries()) {
    for await (const s of vsink.samples(r.startMs / 1000, r.endMs / 1000)) {
      try {
        const t = s.timestamp * 1000;
        s.draw(ctx, 0, 0, canvas.width, canvas.height);
        drawScene(ctx, scene, t);
        drawCaption(ctx, scene, r, i, ranges.length, clip.rate);
        // 区切りの最初のフレームは区切りの頭より前から始まることがある。前の区切りより前に戻らないよう、頭に詰める
        await video.add(cursor + Math.max(0, s.timestamp - r.startMs / 1000) / clip.rate, s.duration / clip.rate);
        report(canvas);
      } finally {
        s.close();
      }
    }
    if (asink && audio) {
      let mix: ReturnType<typeof createClapMixer> | null = null;
      let next = cursor;
      for await (const a of asink.samples(r.startMs / 1000, r.endMs / 1000)) {
        try {
          if (a.timestamp < r.startMs / 1000) continue;
          mix ??= options.claps ? createClapMixer(claps, a.sampleRate, options.clapVolume, options.clapOffsetMs) : null;
          const st = stretch(mixed(a, mix), a.numberOfFrames, a.numberOfChannels, clip.rate);
          // 音の塊がすき間なく続くよう、時刻は前の塊の終わりから数える
          // add は渡したサンプルを閉じないので、渡し終えたら閉じる
          const out = new AudioSample({ data: st.data, format: "f32-planar", numberOfChannels: a.numberOfChannels, sampleRate: a.sampleRate, timestamp: next });
          try {
            await audio.add(out);
          } finally {
            out.close();
          }
          next += st.frames / a.sampleRate;
        } finally {
          a.close();
        }
      }
    }
    cursor += (r.endMs - r.startMs) / 1000 / clip.rate;
  }
  await output.finalize();
  return new Blob([target.buffer!], { type: "video/mp4" });
}

self.onmessage = async (e: MessageEvent<ExportRequest>) => {
  try {
    const req = e.data;
    post({ type: "done", blob: req.kind === "full" ? await full(req) : await clips(req) });
  } catch (err) {
    post({ type: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
