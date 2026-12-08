import type { LaneMapping, SpeedSpan } from "@/types/videoAnalysis/lanes";
import type { Note, Tempo } from "@/types/videoAnalysis/chart";
import type { Rect } from "@/types/videoAnalysis/video";
import { posToMs } from "@bpim/textage";
import { NOTE_BOTTOM_AT_ONSET } from "./band";
import { bandTime } from "./timeline";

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

/** 昇順の xs のうち、v 以上で最初の添字 */
function lowerBound(xs: number[], v: number): number {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid]! < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** 昇順の xs に、t から tol 以内のものがあるか */
const near = (xs: number[], t: number, tol: number): boolean => {
  const i = lowerBound(xs, t - tol);
  return i < xs.length && xs[i]! <= t + tol;
};

const argmax = (xs: ArrayLike<number>): number => {
  let k = 0;
  for (let i = 1; i < xs.length; i++) if (xs[i]! > xs[k]!) k = i;
  return k;
};

/** 帯に入ってから判定ラインに届くまでの、譜面の位置の差を調べる範囲と刻み（1 拍 = 32） */
const MIN_LEAD = 4;
const MAX_LEAD = 12 * 32;
const LEAD_STEP = 0.5;
/** 帯に入った時刻の許容差（ms） */
const TOL = 12;
/**
 * 帯に入ってから判定表が増えるまでの位置の差（lead）は、判定ラインまでの差に、表示の遅れ（動画ごとに違う）を足したもの。
 * 遅れを調べる範囲と、窓ごとに許す揺れ（判定表から求めた時刻の対応は、曲の中で 10ms ほど揺れる。上下の帯で同じだけずれる）
 */
const SHIFT_RANGE = 16;
const SHIFT_JITTER = 2.5;

/** HI-SPEED を変えた所を見つけるための、窓の長さと刻み（ms） */
const WIN_MS = 4000;
const WIN_STEP = 1000;
/** 流れる速さを変えたとみなすのに要る、照合できる数の増え方（窓ひとつ分の揺れでは変えない） */
const CHANGE_COST = 12;
/** これより近い速さは、同じ区間にまとめる（割合） */
const SAME_SPEED = 0.04;

/** 窓の中で、いちばんよい速さが他の速さ（15% 以上離れたもの）よりはっきり多く照合できるときだけ、候補にする */
const CLEAR_MIN = 8;
const CLEAR_GAP = 0.25;
const OTHER_SPEED = 0.15;
/** 候補にするのに要る、はっきりした窓の数 */
const MIN_WINDOWS = 2;

/** 区間ごとに細かく合わせるときに、探す範囲と刻み（位置） */
const REFINE_RANGE = 4;
const REFINE_STEP = 0.25;

/** レーンごとに照合するのに要る、配置の一致の割合（これより低ければ、全レーンまとめての照合のまま） */
const PER_LANE_MATCH = 0.6;

/** 配置を選び直すときに、判定ラインに届く位置をずらす量（譜面の位置。16 分 = 8） */
const PHASE_SHIFTS = [-32, -24, -16, -8, 8, 16, 24, 32];

/** 照合する組: 上下の帯の通過時刻（昇順）と、そこに来る譜面のノーツの位置（昇順） */
type Track = { a: number[]; b: number[]; chart: number[] };

/** 区間（映像の時刻 from〜to）と、そこでの判定ラインまでの位置の差・表示の遅れ（lead = dist + shift） */
type Span = { from: number; to: number; dist: number; shift: number };

/** 調べる位置の差（lead）の刻み */
const LEADS = (() => {
  const out: number[] = [];
  for (let l = -SHIFT_RANGE; l <= MAX_LEAD + SHIFT_RANGE; l += LEAD_STEP) out.push(l);
  return out;
})();

/** 位置の差（lead）の刻みごとに、組の譜面のノーツが帯に入る時刻 */
class LeadTable {
  readonly times: number[][][];
  constructor(
    readonly tracks: Track[],
    tempo: Tempo,
    offset: number,
  ) {
    this.times = tracks.map((tr) => LEADS.map((l) => tr.chart.map((p) => posToMs(tempo, p - l) + offset)));
  }
  index(lead: number): number {
    return Math.min(LEADS.length - 1, Math.max(0, Math.round((lead - LEADS[0]!) / LEAD_STEP)));
  }
  get size(): number {
    return this.times[0]?.length ?? 0;
  }
}

/**
 * 流れる速さの変わり目を見つける。判定ラインまでの位置の差 dist（速さに反比例）を候補ごとに、窓の中で照合できる数を数え、
 * 変えるたびに CHANGE_COST を払う最もよい並び（ビタビ）を選ぶ。下の帯は判定ラインに近いぶん、位置の差が kB 倍になる
 */
function findSpans(table: LeadTable, kB: number): Span[] {
  const { tracks } = table;
  const dists: number[] = [];
  for (let d = MIN_LEAD; d <= MAX_LEAD; d += LEAD_STEP) dists.push(d);
  const all = tracks.flatMap((tr) => [...tr.a, ...tr.b]);
  if (!all.length || !tracks.some((tr) => tr.chart.length)) return [{ from: -Infinity, to: Infinity, dist: 32, shift: 0 }];
  const start = Math.min(...all);
  const end = Math.max(...all);

  const slice = (xs: number[], w: number) => xs.slice(lowerBound(xs, w), lowerBound(xs, w + WIN_MS));
  const windows: number[] = [];
  for (let w = start; w < end; w += WIN_STEP) windows.push(w);
  // 窓ごと・帯ごとに、lead の刻みごとの照合できる数
  const counts = windows.map((w) => {
    const ca = new Float64Array(table.size);
    const cb = new Float64Array(table.size);
    tracks.forEach((tr, k) => {
      const a = slice(tr.a, w);
      const b = slice(tr.b, w);
      table.times[k]!.forEach((t, l) => {
        if (a.length) ca[l]! += matchCount(a, slice(t, w), TOL);
        if (b.length) cb[l]! += matchCount(b, slice(t, w), TOL);
      });
    });
    return { ca, cb };
  });
  // 表示の遅れは動画ごとに違い（判定のタイミング調整など）、速さとの見分けがつきにくい（下の帯は上の帯に近く、2 本の差が小さい）。
  // 遅れの候補ごとに区間の並びを求め、いちばんよく説明できた遅れを使う
  let best: { score: number; path: number[]; shift: number } | null = null;
  for (let shift = -SHIFT_RANGE; shift <= SHIFT_RANGE; shift += SHIFT_JITTER) {
    // 窓ごと・速さごとに照合できる数。遅れのまわりの揺れ（上下の帯で同じだけ lead が動く）は窓ごとに選べるようにする
    const emit = counts.map(({ ca, cb }) =>
      dists.map((d) => {
        let v = 0;
        for (let j = shift - SHIFT_JITTER; j <= shift + SHIFT_JITTER; j += LEAD_STEP) v = Math.max(v, ca[table.index(d + j)]! + cb[table.index(kB * d + j)]!);
        return v;
      }),
    );
    const r = bestPath(emit, dists);
    if (r && (!best || r.score > best.score)) best = { ...r, shift };
  }
  if (!best) return [{ from: -Infinity, to: Infinity, dist: 32, shift: 0 }];
  const { path, shift } = best;

  // 窓の並びを区間にまとめる（近い速さはひとつに）。変わり目は、窓の中心の間に置いてから、帯の通過ごとに合う方で詰める
  const spans: Span[] = [];
  path.forEach((dist, i) => {
    const last = spans[spans.length - 1];
    if (last && Math.abs(dist - last.dist) <= last.dist * SAME_SPEED) return;
    const mid = windows[i]! + WIN_MS / 2 - WIN_STEP / 2;
    if (last) last.to = mid;
    spans.push({ from: last ? mid : -Infinity, to: Infinity, dist, shift });
  });
  for (let i = 1; i < spans.length; i++) {
    // 前の変わり目より後、次の区間の終わりより前に収める
    const prev = spans[i - 1]!;
    const cur = spans[i]!;
    const lo = Number.isFinite(prev.from) ? prev.from + 1 : -Infinity;
    const t = Math.min(Math.max(splitAt(prev.dist, cur.dist, shift, cur.from, table, kB), lo), cur.to - 1);
    prev.to = t;
    cur.from = t;
  }
  return spans;
}

/**
 * 速さの候補の中で、窓ごとの照合できる数の和から、変えるたびに CHANGE_COST を引いた値が最も大きい並び（ビタビ）
 * @returns 窓ごとの判定ラインまでの位置の差と、その値。候補がなければ null
 */
function bestPath(emit: number[][], dists: number[]): { path: number[]; score: number } | null {
  const cand = candidates(emit, dists);
  if (!cand.length) return null;
  let score = new Float64Array(cand.length);
  const back: Int32Array[] = [];
  for (const e of emit) {
    const top = argmax(score);
    const from = new Int32Array(cand.length);
    const next = new Float64Array(cand.length);
    cand.forEach((s, c) => {
      const stay = score[c]!;
      const move = score[top]! - CHANGE_COST;
      from[c] = move > stay ? top : c;
      next[c] = Math.max(stay, move) + e[s]!;
    });
    back.push(from);
    score = next;
  }
  let c = argmax(score);
  const total = score[c]!;
  const path = new Array<number>(emit.length);
  for (let i = emit.length - 1; i >= 0; i--) {
    path[i] = dists[cand[c]!]!;
    c = back[i]![c]!;
  }
  return { path, score: total };
}

/**
 * 流れる速さの候補（判定ラインまでの位置の差）。ノーツが一定の間隔で並ぶ所では、ずっと離れた速さでも同じだけ照合できてしまうので、
 * どの速さか見分けのつく窓だけから選ぶ（見分けのつかない窓は、前後の候補のまま続ける）
 * @returns dists の添字
 */
function candidates(emit: number[][], dists: number[]): number[] {
  const peaks: number[] = [];
  for (const e of emit) {
    const s = argmax(e);
    const top = e[s]!;
    if (top < CLEAR_MIN) continue;
    let other = 0;
    e.forEach((v, i) => {
      if (Math.abs(dists[i]! - dists[s]!) > dists[s]! * OTHER_SPEED && v > other) other = v;
    });
    if (top - other < Math.max(3, top * CLEAR_GAP)) continue;
    // 許容差の分だけ最大が続くので、その範囲の真ん中
    let lo = s;
    let hi = s;
    while (lo > 0 && e[lo - 1]! >= top) lo--;
    while (hi < e.length - 1 && e[hi + 1]! >= top) hi++;
    peaks.push((lo + hi) >> 1);
  }
  peaks.sort((x, y) => x - y);
  const out: number[] = [];
  let group: number[] = [];
  const flush = () => {
    if (group.length >= MIN_WINDOWS) out.push(group[group.length >> 1]!);
    group = [];
  };
  for (const p of peaks) {
    if (group.length && dists[p]! - dists[group[0]!]! > dists[group[0]!]! * SAME_SPEED) flush();
    group.push(p);
  }
  flush();
  return out;
}

/**
 * 2 つの速さの変わり目を、前後 WIN_MS の帯の通過で決める。変わり目より前は前の速さで、後は後の速さで照合できる数が最も多い所
 */
function splitAt(d1: number, d2: number, shift: number, guess: number, table: LeadTable, kB: number): number {
  const ev: { t: number; d: number }[] = [];
  table.tracks.forEach((tr, k) => {
    const times = table.times[k]!;
    const add = (v: number[], k1: number) => {
      const t1 = times[table.index(k1 * d1 + shift)]!;
      const t2 = times[table.index(k1 * d2 + shift)]!;
      for (let i = lowerBound(v, guess - WIN_MS); i < v.length && v[i]! < guess + WIN_MS; i++) {
        const t = v[i]!;
        ev.push({ t, d: Number(near(t2, t, TOL)) - Number(near(t1, t, TOL)) });
      }
    };
    add(tr.a, 1);
    add(tr.b, kB);
  });
  if (!ev.length) return guess;
  ev.sort((x, y) => x.t - y.t);
  // 変わり目より後の通過は、後の速さで数える。その増え分（d の後ろからの和）が最も大きい所
  let best = 0;
  let bestAt = guess;
  let sum = 0;
  for (let i = ev.length - 1; i >= 0; i--) {
    sum += ev[i]!.d;
    if (sum > best) {
      best = sum;
      bestAt = i > 0 ? (ev[i - 1]!.t + ev[i]!.t) / 2 : ev[i]!.t - 1;
    }
  }
  return bestAt;
}

/**
 * 刻みより細かく合わせる。照合できた組ごとのずれ（映像の時刻 - 予想の時刻）を譜面の位置に直し、その中央値だけずらす
 * @returns 合わせた位置の差と、照合できた数
 */
function refineLead(tracks: Track[], band: "a" | "b", tempo: Tempo, offset: number, guess: number, span: Span): { lead: number; n: number } {
  // 区間を探したときの刻み・遅れの揺れの分だけ外れていることがあるので、まわりで照合できる数が最も多い所（続く範囲の真ん中）から始める
  const inSpan = (t: number) => t >= span.from && t < span.to;
  const count = (l: number) => {
    let n = 0;
    for (const tr of tracks) n += matchCount(tr[band], tr.chart.map((p) => posToMs(tempo, p - l) + offset).filter(inSpan), TOL);
    return n;
  };
  const grid: number[] = [];
  for (let l = guess - REFINE_RANGE; l <= guess + REFINE_RANGE; l += REFINE_STEP) grid.push(l);
  const c = grid.map(count);
  const top = argmax(c);
  let lo = top;
  let hi = top;
  while (lo > 0 && c[lo - 1]! >= c[top]!) lo--;
  while (hi < c.length - 1 && c[hi + 1]! >= c[top]!) hi++;
  const lead = (grid[lo]! + grid[hi]!) / 2;
  const d: number[] = [];
  for (const tr of tracks) {
    const video = tr[band];
    for (const p of tr.chart) {
      const t = posToMs(tempo, p - lead) + offset;
      if (t < span.from || t >= span.to) continue;
      const i = lowerBound(video, t - TOL);
      if (i >= video.length || video[i]! > t + TOL) continue;
      // ずれ（ms）→ 譜面の位置。映像の方が遅ければ、帯からの距離（lead）は小さい
      const perMs = posToMs(tempo, p - lead + 1) - posToMs(tempo, p - lead) || 1;
      d.push((video[i]! - t) / perMs);
    }
  }
  if (!d.length) return { lead, n: 0 };
  d.sort((x, y) => x - y);
  return { lead: lead - d[d.length >> 1]!, n: d.length };
}

/** 重み付きの中央値 */
function weightedMedian(xs: { v: number; w: number }[]): number {
  const s = [...xs].sort((a, b) => a.v - b.v);
  const half = s.reduce((n, x) => n + x.w, 0) / 2;
  let acc = 0;
  for (const x of s) {
    acc += x.w;
    if (acc >= half) return x.v;
  }
  return s[s.length - 1]?.v ?? 0;
}

/**
 * 流れる速さの区間と、表示の遅れ（judgeLead）を求める。
 * 区間ごとに上下の帯で細かく合わせ、2 本の差から遅れを出す（遅れは曲を通して同じなので、照合できた数で重みを付けた中央値）。
 * 遅れを決めたうえで、上下の帯の両方に合う位置の差（最小二乗）から、区間ごとの速さを出す
 */
function fitSpeeds(tracks: Track[], tempo: Tempo, offset: number, distA: number, kB: number): { judgeLead: number; speeds: SpeedSpan[] } {
  const fitSpan = (sp: Span) => {
    const ra = refineLead(tracks, "a", tempo, offset, sp.dist + sp.shift, sp);
    const rb = refineLead(tracks, "b", tempo, offset, sp.dist * kB + sp.shift, sp);
    return { sp, la: ra.lead, lb: rb.lead, n: Math.min(ra.n, rb.n) };
  };
  const solve = (fit: ReturnType<typeof fitSpan>[]) => {
    const usable = fit.filter((f) => f.n >= 8 && f.la > f.lb);
    const judgeLead = usable.length ? weightedMedian(usable.map((f) => ({ v: f.la - (f.la - f.lb) / (1 - kB), w: f.n }))) : (fit[0]?.sp.shift ?? 0);
    const dists = fit.map((f) => Math.max(f.n ? (f.la - judgeLead + kB * (f.lb - judgeLead)) / (1 + kB * kB) : f.sp.dist + f.sp.shift - judgeLead, MIN_LEAD));
    return { judgeLead, dists };
  };
  let fit = findSpans(new LeadTable(tracks, tempo, offset), kB).map(fitSpan);
  let r = solve(fit);
  // 細かく合わせると同じ速さだった隣どうしは、ひとつにまとめて合わせ直す（区間を探す刻みが粗いので、同じ速さが分かれることがある）
  for (;;) {
    const i = r.dists.findIndex((d, k) => k > 0 && Math.abs(d - r.dists[k - 1]!) <= Math.min(d, r.dists[k - 1]!) * SAME_SPEED);
    if (i < 0) break;
    const a = fit[i - 1]!.sp;
    const b = fit[i]!.sp;
    const merged = fitSpan({ from: a.from, to: b.to, dist: (r.dists[i - 1]! + r.dists[i]!) / 2 + r.judgeLead - a.shift, shift: a.shift });
    fit = [...fit.slice(0, i - 1), merged, ...fit.slice(i + 1)];
    r = solve(fit);
  }
  const speeds = fit.map((f, i) => ({ fromMs: i === 0 ? 0 : f.sp.from, pxPerPos: distA / r.dists[i]! }));
  return { judgeLead: r.judgeLead, speeds };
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

/** 速さが決まった配置に、画面の鍵盤 1〜7 に来る譜面のレーンと、その一致の割合を入れる */
function choosePerm(mapping: LaneMapping, a: number[][], notes: Note[], tempo: Tempo, offset: number) {
  const chartTimes = Array.from({ length: 8 }, (_, l) => notes.filter((n) => n.lane === l).map((n) => bandTime(n, offset, mapping, tempo, "a")));
  const S = a.map((v) => chartTimes.map((c) => matchCount(v, c, 25)));
  let best = -1;
  for (const p of PERMS) {
    let s = 0;
    for (let v = 0; v < 7; v++) s += S[v + 1]![p[v]!]!;
    if (s > best) {
      best = s;
      mapping.perm = p;
    }
  }
  const keys = notes.filter((n) => n.lane !== 0).length;
  mapping.match = keys ? best / keys : 0;
}

/**
 * 16 分がほぼ埋まった譜面では、全レーンまとめての照合が 16 分いくつ分ずれた所でも合ってしまう。
 * 判定ラインに届く位置を 16 分ずつずらし、配置がいちばんよく合う所を選ぶ（レーンごとに見れば、ずれた所では合わない）
 */
function withBestPhase(mapping: LaneMapping, a: number[][], notes: Note[], tempo: Tempo, offset: number): LaneMapping {
  let best = mapping;
  for (const k of PHASE_SHIFTS) {
    const shifted: LaneMapping = { ...mapping, judgeLead: mapping.judgeLead + k };
    choosePerm(shifted, a, notes, tempo, offset);
    if (shifted.match > best.match) best = shifted;
  }
  return best;
}

/**
 * 画面の鍵盤 1〜7 に、譜面のどのレーンが来ているか（RANDOM・MIRROR など、曲を通して同じ配置）を決める。
 * あわせて、流れる速さ（曲の途中で HI-SPEED を変えたら区間ごと）と、判定ラインに届く位置を出す。
 * まず全レーンまとめて照合し、配置が決まったら、レーンごとに照合し直す
 * （16 分の連打のように一定の間隔で並ぶ所は、まとめての照合では、ずっと離れた速さでも合ってしまう）
 * @param a 上の帯の、レーンごとの通過時刻
 * @param b 下の帯の、レーンごとの通過時刻
 * @param notes 譜面のノーツ
 * @param offset 映像の時刻 - 譜面の時刻
 * @param bands 2 本の帯（基準の座標）
 * @param judgeY 判定ラインの高さ（基準の座標）
 */
export function findMapping(a: number[][], b: number[][], notes: Note[], tempo: Tempo, offset: number, bands: { a: Rect; b: Rect }, judgeY: number): LaneMapping {
  // 帯で捉えたのはノーツの上端。判定ラインまでの距離は、そのときのノーツの下端から測る
  const bandY = { a: bands.a.y + NOTE_BOTTOM_AT_ONSET, b: bands.b.y + NOTE_BOTTOM_AT_ONSET };
  const distA = judgeY - bandY.a;
  const kB = (judgeY - bandY.b) / distA;
  const lanePos = (l: number) => notes.filter((n) => n.lane === l).map((n) => n.abs);
  const sorted = (xs: number[]) => [...xs].sort((x, y) => x - y);
  const merged: Track = { a: sorted(a.slice(1).flat()), b: sorted(b.slice(1).flat()), chart: sorted(notes.filter((n) => n.lane !== 0).map((n) => n.abs)) };
  const solve = (tracks: Track[]): LaneMapping => {
    const m: LaneMapping = { perm: PERMS[0]!, match: 0, noteLanes: null, ...fitSpeeds(tracks, tempo, offset, distA, kB), judgeLineY: judgeY, bandY };
    choosePerm(m, a, notes, tempo, offset);
    return m;
  };
  const first = withBestPhase(solve([merged]), a, notes, tempo, offset);
  if (first.match < PER_LANE_MATCH) return first;
  const perLane: Track[] = [{ a: a[0]!, b: b[0]!, chart: lanePos(0) }, ...first.perm.map((l, v) => ({ a: a[v + 1]!, b: b[v + 1]!, chart: lanePos(l) }))];
  const second = solve(perLane);
  return second.match >= first.match ? second : first;
}
