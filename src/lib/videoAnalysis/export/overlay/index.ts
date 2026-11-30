import type { Scene } from "@/types/videoAnalysis/export";
import { drawEmptyPoor } from "./emptyPoor";
import { drawKeyLabels } from "./keyLabels";
import { drawMarks } from "./marks";
import { drawStats } from "./stats";
import { drawSummary } from "./summaryCard";

/**
 * 1 フレームに、選んだものを重ねて描く。座標は基準（1080p の配信レイアウト）で書き、
 * 動画ごとに特定した配置の変換（拡大縮小・平行移動）で実際の位置に合わせる
 * @param t 映像の時刻（ms）
 */
export function drawScene(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, t: number) {
  const { s, dx, dy } = scene.transform;
  ctx.setTransform(s, 0, 0, s, dx, dy);
  if (scene.layers.stats) drawStats(ctx, scene, t);
  if (scene.layers.keyLabels) drawKeyLabels(ctx, scene, t);
  if (scene.layers.emptyPoor) drawEmptyPoor(ctx, scene, t);
  drawMarks(ctx, scene, t);
  if (scene.layers.summary) drawSummary(ctx, scene, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
