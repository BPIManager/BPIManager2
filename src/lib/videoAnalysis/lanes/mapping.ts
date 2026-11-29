import type { LaneMapping } from "@/types/videoAnalysis/lanes";
import type { Profile } from "@/types/videoAnalysis/layout";

/** 譜面の時刻 t のそれぞれに、tol 以内の映像の時刻があれば数える。どちらも昇順 */
function matchCount(video: number[], chart: number[], tol: number): number {
  let c = 0;
  let i = 0;
  for (const t of chart) {
    while (i < video.length && video[i]! < t - tol) i++;
    if (i < video.length && Math.abs(video[i]! - t) <= tol) c++;
  }
  return c;
}

/** 帯に入ってから判定表が増えるまでの時間。全レーンまとめて、照合できる数が最大になる値 */
function estimateLead(video: number[][], chartLane: number[][], offset: number, maxMs = 1500): number {
  const v = video.slice(1).flat().sort((a, b) => a - b);
  const c = chartLane.slice(1).flat().sort((a, b) => a - b);
  let best = [0, 0];
  for (let lead = 0; lead < maxMs; lead += 4) {
    const n = matchCount(v, c.map((t) => t + offset - lead), 12);
    if (n > best[0]!) best = [n, lead];
  }
  return best[1]!;
}

const PERMS = (() => {
  const out: number[][] = [];
  const rec = (rest: number[], cur: number[]) => {
    if (!rest.length) out.push(cur);
    rest.forEach((x, i) => rec([...rest.slice(0, i), ...rest.slice(i + 1)], [...cur, x]));
  };
  rec([1, 2, 3, 4, 5, 6, 7], []);
  return out;
})();

/**
 * 画面の鍵盤 1〜7 に、譜面のどのレーンが来ているか（RANDOM・MIRROR など、曲を通して同じ配置）を決める。
 * あわせて、2 本の帯の通過時刻の差から、流れる速さを出す
 * @param a 上の帯の、レーンごとの通過時刻
 * @param b 下の帯の、レーンごとの通過時刻
 * @param chartLane 譜面のレーンごとのノーツ時刻
 * @param offset 映像の時刻 - 譜面の時刻
 */
export function findMapping(a: number[][], b: number[][], chartLane: number[][], offset: number, profile: Profile): LaneMapping {
  const leadA = estimateLead(a, chartLane, offset);
  const leadB = estimateLead(b, chartLane, offset, leadA);
  const speed = (profile.bandB.y - profile.bandA.y) / Math.max(leadA - leadB, 1);
  const shifted = chartLane.map((ts) => ts.map((t) => t + offset - leadA));
  const S = a.map((v) => shifted.map((c) => matchCount(v, c, 25)));
  let best = -1;
  let perm = PERMS[0]!;
  for (const p of PERMS) {
    let s = 0;
    for (let v = 0; v < 7; v++) s += S[v + 1]![p[v]!]!;
    if (s > best) {
      best = s;
      perm = p;
    }
  }
  const keys = chartLane.slice(1).reduce((n, l) => n + l.length, 0);
  return { perm, match: keys ? best / keys : 0, noteLanes: null, leadMs: leadA, speed };
}
