import { NARROW_PX, prefersReducedMotion } from "@/lib/landing/motion";

/** 場面の番号の最後。0=最初 1=ダッシュボード 2=傾向 3=ライバル 4=比較 5=アリーナ平均 6=更新ログ */
export const LAST_SCENE = 6;
/** 最後の場面を見せたまま止めておく長さ（場面の数で数える） */
const SCENE_HOLD = 0.35;
const NARROW_HEADER_OFFSET = 84;
/** PC で節の上に残す隙間 */
const WIDE_SECTION_GAP = 40;

export const LANDING_IDS = {
  scenes: "scenes",
  bpi: "bpi",
  features: "features",
  sharing: "sharing",
  ai: "ai",
  login: "login",
} as const;

/** ページ内の移動先。at は場面の番号、id は節 */
export type LandingTarget = { at: number } | { id: string };

const byId = (id: string) => document.getElementById(id);
const stageHeight = (track: HTMLElement) =>
  track.firstElementChild?.clientHeight ?? window.innerHeight;

/** スクロール量から求めた場面の位置（0〜LAST_SCENE） */
export const sceneProgress = (track: HTMLElement): number => {
  const rect = track.getBoundingClientRect();
  const run = rect.height - stageHeight(track);
  const p = (-rect.top / run) * (LAST_SCENE + SCENE_HOLD);
  return Math.max(0, Math.min(LAST_SCENE, p || 0));
};

/** いまの場面の位置。まだ描いていなければ 0 */
export const readScene = (): number => {
  const track = byId(LANDING_IDS.scenes);
  return track ? sceneProgress(track) : 0;
};

const isPastScenes = () => {
  const bottom = byId(LANDING_IDS.scenes)?.getBoundingClientRect().bottom ?? 0;
  return bottom <= window.innerHeight * 0.6;
};

/** いま見ている移動先の番号 */
export const currentTarget = (targets: readonly LandingTarget[]): number => {
  const scene = isPastScenes() ? Infinity : readScene();
  return targets.reduce((current, target, i) => {
    const reached =
      "at" in target
        ? scene >= target.at - 0.45
        : (byId(target.id)?.getBoundingClientRect().top ?? Infinity) <
          window.innerHeight * 0.5;
    return reached ? i : current;
  }, 0);
};

const topOf = (target: LandingTarget): number | null => {
  if ("at" in target) {
    const track = byId(LANDING_IDS.scenes);
    if (!track) return null;
    const run = track.offsetHeight - stageHeight(track);
    return (
      track.getBoundingClientRect().top +
      window.scrollY +
      (run * target.at) / (LAST_SCENE + SCENE_HOLD)
    );
  }
  const section = byId(target.id);
  if (!section) return null;
  const top = section.getBoundingClientRect().top + window.scrollY;
  // 画面に留めて横へ送る節は、留まり始める位置へ合わせる
  if (section.dataset.pinned !== undefined) return top;
  if (window.innerWidth > NARROW_PX) return top - WIDE_SECTION_GAP;
  // 見出しをヘッダーのすぐ下へ出す
  const padding = parseFloat(getComputedStyle(section).paddingTop);
  return top + padding - NARROW_HEADER_OFFSET;
};

export const jumpTo = (target: LandingTarget) => {
  const top = topOf(target);
  if (top === null) return;
  const near = Math.abs(top - window.scrollY) < window.innerHeight * 3;
  window.scrollTo({
    top,
    behavior: near && !prefersReducedMotion() ? "smooth" : "auto",
  });
};
