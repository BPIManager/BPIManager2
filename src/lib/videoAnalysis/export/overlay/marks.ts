import type { DeltaWords } from "@/lib/videoAnalysis/analysis/timing";
import type { Scene, SceneNote } from "@/types/videoAnalysis/export";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";
import type { Profile } from "@/types/videoAnalysis/layout";
import { JUDGE_COLOR, JUDGE_LABEL, TIMING_COLOR, TIMING_LABEL } from "../palette";
import { dot, font, MUTED, msLabel, panel, text } from "./kit";
import { msToPos } from "@bpim/textage";
import { speedAt } from "@/lib/videoAnalysis/lanes/timeline";

/** 札の高さ（いちばん新しい札は判定ラインの少し上、レーンの横に出す） */
const TAG_H = 34;
const SLOT = TAG_H + 4;
/** 札を残す時間と、押し下げの動きにかける時間 */
const LIFE_MS = 1600;
const PUSH_MS = 120;

/**
 * 映像の時刻 t に、判定ラインに届く位置が hitPos のノーツがある高さ（基準の座標）。
 * HI-SPEED を変えると、画面のノーツはすべてその場で新しい速さの間隔になるので、その時刻の速さで決まる
 */
export const noteY = (scene: Pick<Scene, "tempo" | "offsetMs" | "speeds" | "judgeLineY">, hitPos: number, t: number): number =>
  scene.judgeLineY - (hitPos - msToPos(scene.tempo, t - scene.offsetMs)) * speedAt(scene.speeds, t);

/** 映像の時刻 t に、落ちてくる途中の印と、その高さ（marks は hitMs の昇順） */
function falling(scene: Scene, t: number): { m: SceneNote; y: number }[] {
  // ノーツが見え始める所（レーンカバーの下端）から出す
  const top = scene.laneTopY;
  const out: { m: SceneNote; y: number }[] = [];
  for (const m of scene.marks) {
    if (m.hitMs < t || !m.laneKnown) continue;
    const y = noteY(scene, m.hitPos, t);
    if (y < top) break;
    out.push({ m, y });
  }
  return out;
}

/** 判定ラインに届いてから LIFE_MS 以内の印（新しい順） */
function recent(marks: SceneNote[], t: number): SceneNote[] {
  const out: SceneNote[] = [];
  for (const m of marks) {
    if (m.hitMs > t) break;
    if (m.hitMs >= t - LIFE_MS) out.push(m);
  }
  return out.reverse();
}

/**
 * 取りこぼすノーツを、落ちてくる間は判定の色の枠で囲む。
 * 判定と FAST/SLOW・推定 ms の札は、目で追わなくて済むよう判定ラインの横に固定で出し、
 * 新しい札が出るたびに古い札を下へ押し出して、薄くしながら消していく
 */
export function drawMarks(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, t: number) {
  const p = PROFILES[scene.profile];
  ctx.save();
  ctx.textBaseline = "middle";
  for (const { m, y } of falling(scene, t)) {
    const [x0, x1] = p.lanes[m.lane]!;
    ctx.beginPath();
    ctx.roundRect(x0 - 4, y - 13, x1 - x0 + 9, 20, 5);
    ctx.lineWidth = 3;
    ctx.strokeStyle = JUDGE_COLOR[m.judge];
    ctx.setLineDash(m.ambiguous ? [5, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const tags = recent(scene.marks, t);
  // 自分より新しい札が出た数だけ下へずれる（出た直後は PUSH_MS かけて滑らかに）
  let offset = 0;
  tags.forEach((m, i) => {
    if (i > 0) offset += Math.min((t - tags[i - 1]!.hitMs) / PUSH_MS, 1);
    const age = (t - m.hitMs) / LIFE_MS;
    const alpha = Math.max(0, Math.min(1, (t - m.hitMs) / 60)) * Math.max(0, 1 - Math.max(age, offset / 6));
    if (alpha <= 0.02) return;
    ctx.globalAlpha = alpha;
    drawTag(ctx, m, scene.showTiming, scene.judgeLineY - 36 + offset * SLOT, p, scene.labels.delta);
  });
  ctx.restore();
}

function drawTag(ctx: OffscreenCanvasRenderingContext2D, m: SceneNote, showTiming: boolean, y: number, p: Profile, words: DeltaWords) {
  const timing = showTiming && (m.timing === "fast" || m.timing === "slow") ? m.timing : null;
  const sub = [timing ? TIMING_LABEL[timing] : "", showTiming ? msLabel(m, words) : ""].filter(Boolean).join(" ");
  ctx.font = font(21, 800);
  const w1 = ctx.measureText(JUDGE_LABEL[m.judge]).width;
  ctx.font = font(18, 700);
  const w2 = sub ? ctx.measureText(sub).width + 12 : 0;
  // レーンが左にあれば札はその右へ、右にあれば左へ伸ばす
  const w = 40 + w1 + w2;
  const x = p.overlay.tagAlign === "left" ? p.overlay.tagX : p.overlay.tagX - w;
  panel(ctx, x, y - TAG_H / 2, w, TAG_H, TAG_H / 2, "rgba(8,11,18,0.72)");
  dot(ctx, x + 17, y, 6, JUDGE_COLOR[m.judge]);
  const end = text(ctx, JUDGE_LABEL[m.judge], x + 30, y + 1, 21, "#ffffff", 800);
  if (sub) text(ctx, sub, end + 10, y + 1, 18, timing ? TIMING_COLOR[timing] : MUTED, 700);
}
