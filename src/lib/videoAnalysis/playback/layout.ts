import type { LayoutTransform, ProfileId } from "@/types/videoAnalysis/layout";
import type { Side } from "@/types/videoAnalysis/playback";
import type { ProbeResult } from "@/types/videoAnalysis/video";
import { chooseProfile, defaultTransform, findJudgeLabel, profileOfSide } from "@/lib/videoAnalysis/layout/fit";
import { sideOf } from "@/lib/videoAnalysis/layout/side";
import { cluesOf, type FrameClues } from "@/lib/videoAnalysis/title/fromFrame";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";
import { readFrames } from "./workers";

export type LayoutReading = {
  profile: ProfileId;
  transform: LayoutTransform;
  /** 「JUDGE」の文字の中心（基準の座標）。見つからなければ null */
  judge: { x: number; y: number } | null;
  detected: boolean;
  side: Side | null;
  clues: FrameClues[];
};

/**
 * 曲の途中のフレームを OCR し、プレーする場所の配置（レーンと一緒に動く文字の位置から）と、判定表の手がかり（JUDGE の文字）、
 * 曲の手がかり（曲名・難易度・レベル）を取り出す
 */
export async function readLayout(probe: ProbeResult): Promise<LayoutReading> {
  const boxes = await readFrames(probe.frames);
  const fits = boxes.map((b) => chooseProfile(b, probe.width)).filter((f) => f !== null);
  fits.sort((a, b) => b.matched - a.matched || a.worst - b.worst);
  const side = fits[0] ? PROFILES[fits[0].profile].side : sideOf(boxes.flat(), probe.width);
  const profile = fits[0]?.profile ?? profileOfSide(side ?? "1P");
  const transform = fits[0]?.transform ?? defaultTransform(probe.width);
  const judge = boxes.map((b) => findJudgeLabel(b, transform)).find((j) => j !== null) ?? null;
  return { profile, transform, judge, detected: fits.length > 0, side, clues: boxes.map((b, i) => cluesOf(b, probe.frames[i]!)) };
}
