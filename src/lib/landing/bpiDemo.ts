import {
  clamp01,
  keyframes,
  playWhileVisible,
  prefersReducedMotion,
  segment,
} from "@/lib/landing/motion";

/** 実際の譜面の、BPI 0〜100 を 10 刻みにした EX スコア */
export const DEMO_SONGS = [
  {
    title: "冥",
    max: 4000,
    scores: [2764, 3010, 3245, 3435, 3584, 3698, 3782, 3844, 3889, 3922, 3945],
  },
  {
    title: "AA",
    max: 3668,
    scores: [3168, 3356, 3466, 3536, 3581, 3610, 3630, 3642, 3651, 3657, 3660],
  },
  {
    title: "灼熱Beach Side Bunny",
    max: 3438,
    scores: [2335, 2412, 2554, 2717, 2877, 3020, 3138, 3230, 3299, 3348, 3381],
  },
] as const;
const AA = DEMO_SONGS[1].scores;
/** 見本のプレイヤーの AA のスコアと BPI */
const MY_SCORE = 3575;
const MY_BPI = 38.6;
/** 見本のプレイヤーの、BPI 0〜 を 10 刻みにした ☆12 の曲数と総合 BPI */
const SONG_COUNTS = [13, 26, 65, 94, 41, 1];
const TOTAL_BPI = 36.47;

/** BPI 0〜100 を 10 刻みにした色。先頭は 0 未満 */
const COLORS = [
  "#4a5568",
  "#4a82b8",
  "#2c67a8",
  "#3a8ad8",
  "#3a9ca3",
  "#3fae70",
  "#57c887",
  "#b0da78",
  "#fbc95c",
  "#fc9468",
  "#ff40c0",
] as const;
const INK = "#f1f3f7";
const MUTED = "#b9c3d6";
const DARK = "#0a1120";
const LINE = "#33415f";
const TRACK = "#22304d";

/** 各段階を見せる秒数 */
const DURATIONS = [5, 6, 8, 6] as const;
/** 動かさないときに見せる、終わりからの秒数 */
const STILL_BEFORE_END = 0.6;

export type DemoLabel =
  | "aaScore"
  | "rank"
  | "played"
  | "totalBpi"
  | "average"
  | "around50"
  | "best"
  | "mine"
  | "onePoint"
  | "perPoint";
export interface DemoLabels extends Record<DemoLabel, string> {
  points: (n: number) => string;
  songs: (n: number) => string;
  place: (n: number) => string;
}
/** グラフの上に出す 2 つの数字（名前と値） */
export type DemoNumbers = [string, string, string, string];

export interface BpiDemoOptions {
  canvas: HTMLCanvasElement;
  labels: DemoLabels;
  /** 描くたびに、段階・その進み具合・上に出す数字を渡す */
  onFrame: (step: number, progress: number, numbers: DemoNumbers) => void;
}

interface Pen {
  c: CanvasRenderingContext2D;
  w: number;
  h: number;
  labels: DemoLabels;
}

/** 10 刻みの表をつないだ、BPI に対する EX スコア */
export const scoreAt = (scores: readonly number[], bpi: number) => {
  const i = Math.min(9, Math.floor(bpi / 10));
  return scores[i] + (scores[i + 1] - scores[i]) * (bpi / 10 - i);
};
/** 推定順位。BpiCalculator.estimateRankFromBpi と同じ式 */
export const rankAt = (bpi: number) => Math.ceil(2616 ** ((100 - bpi) / 100));

const setFont = ({ c }: Pen, size: number, weight = 700) => {
  c.font = `${weight} ${size}px Inter,"Noto Sans JP","Noto Sans TC","Noto Sans KR",sans-serif`;
};
const text = (
  { c }: Pen,
  value: string,
  x: number,
  y: number,
  color: string = MUTED,
  align: CanvasTextAlign = "left",
) => {
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(value, x, y);
};
const box = (
  { c }: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  radius = h / 2,
) => {
  if (w <= 0 || h <= 0) return;
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(radius, w / 2, h / 2));
  c.fill();
};
const colorAt = (bpi: number) =>
  COLORS[1 + Math.min(9, Math.max(0, Math.floor(bpi / 10)))];

/** 皆伝平均と歴代全一のあいだに、自分のスコアが収まる */
const drawScale = (pen: Pen, t: number): DemoNumbers => {
  const { c, w, h, labels } = pen;
  const left = 2;
  const width = w - 4;
  const y = h * 0.4;
  const barH = 30;
  const xOf = (bpi: number) => left + (bpi / 100) * width;
  const k = segment(t, 1.2, 3.4);
  const bpi = k * MY_BPI;

  c.save();
  c.beginPath();
  c.roundRect(left, y, Math.max(1, width * segment(t, 0, 0.9)), barH, 8);
  c.clip();
  for (let i = 0; i < 10; i++) {
    const cell = width / 10;
    const x = left + i * cell;
    c.fillStyle = COLORS[i + 1];
    c.globalAlpha = 0.3;
    c.fillRect(x, y, cell + 1, barH);
    c.globalAlpha = 1;
    c.fillRect(x, y, Math.max(0, Math.min(cell + 1, xOf(bpi) - x)), barH);
  }
  c.restore();

  const marks = [
    [0, labels.average, "left", 0.2],
    [50, labels.around50, "center", 0.5],
    [100, labels.best, "right", 0.8],
  ] as const;
  for (const [value, name, align, at] of marks) {
    const x = xOf(value);
    c.globalAlpha = segment(t, at, at + 0.5);
    setFont(pen, 24, 800);
    text(pen, String(value), x, y + barH + 40, INK, align);
    setFont(pen, 14);
    text(pen, name, x, y + barH + 64, MUTED, align);
    text(
      pen,
      labels.points(scoreAt(AA, value)),
      x,
      y + barH + 86,
      MUTED,
      align,
    );
  }

  c.globalAlpha = segment(t, 0.9, 1.3);
  if (c.globalAlpha > 0) {
    const x = xOf(bpi);
    setFont(pen, 14, 800);
    const half = Math.max(64, c.measureText(labels.mine).width / 2 + 14);
    const center = Math.max(half + 2, Math.min(w - half - 2, x));
    box(pen, center - half, y - 56, half * 2, 34, INK, 8);
    box(pen, x - 2, y - 24, 4, barH + 30, INK, 2);
    text(pen, labels.mine, center, y - 34, DARK, "center");
  }
  c.globalAlpha = 1;
  const score = k < 1 ? Math.round(scoreAt(AA, bpi)) : MY_SCORE;
  return [labels.aaScore, String(score), "BPI", bpi.toFixed(1)];
};

/** 3 曲を同じ BPI の高さで一斉に動かす */
const drawSongs = (pen: Pen, t: number): DemoNumbers => {
  const { w, h, labels } = pen;
  const bpi = keyframes(t, [
    [0.4, 0],
    [2.6, 50],
    [6, 50],
  ]);
  const row = h / DEMO_SONGS.length;
  DEMO_SONGS.forEach(({ title, max, scores }, i) => {
    const y = row * i + row * 0.62;
    const score = scoreAt(scores, bpi);
    const width = w * segment(t, i * 0.12, 0.5 + i * 0.12);
    setFont(pen, 16);
    text(pen, title, 0, y - 16, INK);
    setFont(pen, 22, 800);
    text(pen, labels.points(Math.round(score)), w, y - 14, INK, "right");
    box(pen, 0, y, width, 14, TRACK);
    box(pen, 0, y, Math.min(width, (w * score) / max), 14, colorAt(bpi));
  });
  return ["BPI", bpi.toFixed(1), labels.rank, labels.place(rankAt(bpi))];
};

/** 点がのぼるほど、10 上げるのに必要な点数の幅が狭くなる */
const drawCurve = (pen: Pen, t: number): DemoNumbers => {
  const { c, w, h, labels } = pen;
  const bpi = keyframes(t, [
    [0.5, 0],
    [2.2, 20],
    [4.2, 60],
    [6.6, 100],
  ]);
  const step = Math.max(0, Math.min(9, Math.ceil(bpi / 10) - 1));
  const perPoint = 10 / (AA[step + 1] - AA[step]);
  const score = scoreAt(AA, bpi);
  const left = 2;
  const right = w - 14;
  const bottom = h - 26;
  const top = 16;
  const min = AA[0];
  const max = AA[10];
  const xOf = (v: number) => left + ((v - min) / (max - min)) * (right - left);
  const yOf = (v: number) => bottom - (v / 100) * (bottom - top);

  c.globalAlpha = 0.75;
  for (let i = 0; i <= step; i++) {
    const until = Math.min(bpi, (i + 1) * 10);
    const x0 = xOf(AA[i]);
    const x1 = xOf(scoreAt(AA, until));
    c.fillStyle = COLORS[i + 1];
    c.beginPath();
    c.moveTo(x0, bottom);
    c.lineTo(x0, yOf(i * 10));
    c.lineTo(x1, yOf(until));
    c.lineTo(x1, bottom);
    c.fill();
  }
  c.globalAlpha = 1;
  c.strokeStyle = LINE;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, bottom);
  c.lineTo(w, bottom);
  c.stroke();

  c.strokeStyle = INK;
  c.lineWidth = 2.5;
  c.lineJoin = "round";
  c.beginPath();
  AA.forEach((v, i) => c.lineTo(xOf(v), yOf(i * 10)));
  c.globalAlpha = 0.4;
  c.stroke();
  c.globalAlpha = 1;
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(xOf(score), yOf(bpi), 8, 0, 7);
  c.fill();
  setFont(pen, 13);
  text(pen, labels.points(min), left, h - 6);
  text(pen, labels.points(max), right, h - 6, MUTED, "right");

  // 1 点の重さを四角の大きさで見せる
  const fit = Math.min(1, w / 520);
  const size = (30 + 82 * Math.sqrt(perPoint / 3.34)) * fit;
  box(pen, left + 4, top, size, size, COLORS[step + 1], 8);
  const labelSize = Math.max(12, size * 0.3);
  setFont(pen, labelSize, 900);
  const labelY = top + size / 2 + labelSize * 0.36;
  text(pen, labels.onePoint, left + 4 + size / 2, labelY, "#07101f", "center");
  setFont(pen, 14);
  text(pen, labels.perPoint, left + 18 + size, top + 16);
  setFont(pen, 26 * Math.max(0.8, fit), 800);
  text(pen, `BPI +${perPoint.toFixed(2)}`, left + 18 + size, top + 44, INK);
  return [labels.aaScore, String(Math.round(score)), "BPI", bpi.toFixed(1)];
};

/** 1 曲ずつの BPI が積み上がり、総合 BPI の線が立つ */
const drawTotal = (pen: Pen, t: number): DemoNumbers => {
  const { c, w, h, labels } = pen;
  const k = segment(t, 2.6, 4.2);
  const bottom = h - 28;
  const perRow = w < 420 ? 6 : 8;
  const column = w / SONG_COUNTS.length;
  const gap = 2;
  const size = Math.min(
    (column - 10) / perRow - gap,
    (bottom - 46) / Math.ceil(Math.max(...SONG_COUNTS) / perRow) - gap,
  );
  const pitch = size + gap;
  let landed = 0;
  SONG_COUNTS.forEach((count, i) => {
    const x0 = i * column + (column - perRow * pitch) / 2;
    c.fillStyle = COLORS[i + 1];
    for (let j = 0; j < count; j++) {
      const at = 0.1 + (((j * 37 + i * 53) % 97) / 97) * 1.5;
      const fall = segment(t, at, at + 0.6);
      if (fall <= 0) continue;
      if (fall >= 1) landed++;
      const y = bottom - (Math.floor(j / perRow) + 1) * pitch;
      c.globalAlpha = fall * (1 - 0.45 * k);
      c.fillRect(x0 + (j % perRow) * pitch, y - (1 - fall) * 70, size, size);
    }
    c.globalAlpha = 1;
    setFont(pen, 13);
    text(pen, `${i * 10}〜`, i * column + column / 2, h - 8, MUTED, "center");
  });
  if (k > 0) {
    const x = (TOTAL_BPI / 10) * column;
    c.globalAlpha = k;
    c.fillStyle = INK;
    c.fillRect(x - 1.5, bottom - (bottom - 30) * k, 3, (bottom - 30) * k);
    setFont(pen, 17, 800);
    text(pen, `${labels.totalBpi} ${TOTAL_BPI}`, x, 20, INK, "center");
    c.globalAlpha = 1;
  }
  const total = (TOTAL_BPI * k).toFixed(2);
  return [labels.played, labels.songs(landed), labels.totalBpi, total];
};

const SCENES = [drawScale, drawSongs, drawCurve, drawTotal];

/** BPI の説明を 4 段階で自動再生する */
export const startBpiDemo = ({ canvas, labels, onFrame }: BpiDemoOptions) => {
  const c = canvas.getContext("2d");
  if (!c) return { go: () => {}, stop: () => {} };
  const still = prefersReducedMotion();
  const startOf = (i: number) => (still ? DURATIONS[i] - STILL_BEFORE_END : 0);
  let step = 0;
  let time = startOf(0);

  const paint = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const pixelW = Math.round(w * ratio);
    const pixelH = Math.round(h * ratio);
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, w, h);
    const numbers = SCENES[step]({ c, w, h, labels }, time);
    onFrame(step, clamp01(time / DURATIONS[step]), numbers);
  };
  const go = (next: number) => {
    step = next;
    time = startOf(next);
    paint();
  };

  let stopped = false;
  const observer = new ResizeObserver(paint);
  observer.observe(canvas);
  void document.fonts.ready.then(() => {
    if (!stopped) paint();
  });
  const pause = still
    ? undefined
    : playWhileVisible(canvas, 0.3, (seconds) => {
        time += seconds;
        if (time >= DURATIONS[step]) go((step + 1) % SCENES.length);
        else paint();
      });
  return {
    go,
    stop: () => {
      stopped = true;
      observer.disconnect();
      pause?.();
    },
  };
};
