import { canEncodeAudio, canEncodeVideo, QUALITY_HIGH, type AudioCodec, type VideoCodec } from "mediabunny";
import { analysisError } from "@/lib/videoAnalysis/errors";

export type VideoEncoding = { codec: VideoCodec; hardwareAcceleration?: "prefer-hardware" };

export type AudioEncoding = { codec: AudioCodec; transform?: { sampleRate: number } };

/**
 * 書き出しの映像の符号化。H.264 を GPU で符号化できればそれを使い、できなければブラウザに任せる。
 * Firefox などは GPU を求めた設定を断るので、H.264 → VP9 → AV1 の順に符号化できるものを探す
 */
export async function chooseVideoEncoding(width: number, height: number): Promise<VideoEncoding> {
  const tries: VideoEncoding[] = [{ codec: "avc", hardwareAcceleration: "prefer-hardware" }, { codec: "avc" }, { codec: "vp9" }, { codec: "av1" }];
  for (const e of tries) if (await canEncodeVideo(e.codec, { width, height, quality: QUALITY_HIGH, ...e })) return e;
  throw analysisError("exportUnsupported", `${width}x${height}`);
}

/** 書き出しの音声の符号化。AAC を符号化できないブラウザでは Opus にする（Opus は 48kHz にしか対応しない環境がある） */
export async function chooseAudioEncoding(numberOfChannels: number, sampleRate: number): Promise<AudioEncoding> {
  const tries: AudioEncoding[] = [{ codec: "aac" }, { codec: "opus" }, { codec: "opus", transform: { sampleRate: 48_000 } }];
  for (const e of tries) if (await canEncodeAudio(e.codec, { numberOfChannels, sampleRate: e.transform?.sampleRate ?? sampleRate })) return e;
  throw analysisError("exportUnsupported", "audio");
}
