import type { Scene } from "@/types/videoAnalysis/export";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";
import { font, panel } from "./kit";

/**
 * 画面の鍵盤それぞれに、元の譜面のどのレーンかを出す（RANDOM なら 1432657 のように固定）。
 * 配置が曲の途中で変わる（S-RANDOM）ときは、その鍵盤に次に来るノーツの元のレーンを出す
 */
export function drawKeyLabels(ctx: OffscreenCanvasRenderingContext2D, scene: Scene, t: number) {
  const p = PROFILES[scene.profile];
  const LABEL_Y = p.overlay.keyLabelY;
  const labels: (number | null)[] = Array(8).fill(null);
  if (scene.perm) scene.perm.forEach((orig, i) => (labels[i + 1] = orig));
  else {
    for (const n of scene.notes) {
      if (n.lane === 0 || n.hitMs < t - 50) continue;
      if (labels[n.lane] === null) labels[n.lane] = n.origLane;
      if (labels.slice(1).every((v) => v !== null)) break;
    }
  }
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = font(22, 800);
  for (let lane = 1; lane < 8; lane++) {
    const v = labels[lane];
    if (v === null || v === undefined) continue;
    const [x0, x1] = p.lanes[lane]!;
    const cx = (x0 + x1) / 2;
    panel(ctx, cx - 17, LABEL_Y - 17, 34, 34, 9, "rgba(8,11,18,0.75)");
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(v), cx, LABEL_Y + 1);
  }
  ctx.restore();
}
