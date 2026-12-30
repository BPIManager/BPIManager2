import {
  clamp01,
  glide,
  playWhileVisible,
  prefersReducedMotion,
} from "@/lib/landing/motion";
import { BpiCalculator } from "@/lib/bpi";
import { getDJRank } from "@/utils/songs/djRank";

/** ANOTHER 譜面で、AAA と MAX- にちょうど届いたときの BPI */
export const RANK_SONGS = [
  { title: "mosaic", aaa: -13.5, maxMinus: 0.3 },
  { title: "AA", aaa: 4.2, maxMinus: 19.9 },
  { title: "3y3s", aaa: 33.7, maxMinus: 52.2 },
  { title: "惑星鉄道", aaa: 60.5, maxMinus: 90.5 },
] as const;
/** AA（ANOTHER）の理論値 */
export const AA_MAX_SCORE = 3668;
/** AA（ANOTHER）で、その EX スコアから 1 点伸ばしたときに上がる BPI */
export const POINT_GAINS = [
  { score: 3400, gain: 0.08 },
  { score: 3600, gain: 0.36 },
  { score: 3640, gain: 0.91 },
  { score: 3659, gain: 3.01 },
] as const;
/** 見本のプレイヤーの、1 曲の BPI と総合 BPI */
const MY_BPI = 38.6;
const TOTAL_BPI = 36.47;
/** 総合 BPI の図の並び。1 マスが 1 曲 */
const COLUMNS = 7;
const ROWS = 4;
/** 見本のプレイヤーが未プレイの曲のマス（列, 行） */
const UNPLAYED = ["5,0", "1,1", "3,1", "6,2", "2,2", "0,3", "4,3"];
/** 見本のプレイヤーの 1 曲ごとの BPI。未プレイの曲は推定した値で、散らばりが小さい */
const SONGS = Array.from({ length: COLUMNS * ROWS }, (_, k) => {
  const [i, j] = [k % COLUMNS, Math.floor(k / COLUMNS)];
  const spread = ((k * 17 + 5) % 28) / 28 - 0.5;
  const played = !UNPLAYED.includes(`${i},${j}`);
  return { i, j, played, bpi: 35 + spread * (played ? 34 : 10) };
});

const INK = "#f1f3f7";
const MUTED = "#b9c3d6";
const FRAME = "#7583a6";
type Rgb = readonly [number, number, number];
/** ブロックの上・左・右の面 */
type Faces = readonly [top: Rgb, left: Rgb, right: Rgb];
const BLUE: Faces = [
  [143, 208, 255],
  [63, 143, 240],
  [37, 102, 196],
];
const CORAL: Faces = [
  [255, 177, 153],
  [255, 106, 74],
  [204, 68, 39],
];
/** 推定した曲のブロック。そろう前と、そろった後 */
const PALE: Faces = [
  [238, 242, 252],
  [184, 195, 222],
  [142, 155, 190],
];
const PALE_CORAL: Faces = [
  [255, 226, 216],
  [250, 176, 156],
  [216, 128, 108],
];
const PIT = "#0b1533";
/** 未プレイの穴の枠を描く高さ（BPI） */
const PIT_RIM = 26;
const rgb = (color: Rgb) => `rgb(${color.join(" ")})`;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const blend = (from: Faces, to: Faces, k: number): Faces => {
  const face = (i: 0 | 1 | 2): Rgb => [
    mix(from[i][0], to[i][0], k),
    mix(from[i][1], to[i][1], k),
    mix(from[i][2], to[i][2], k),
  ];
  return [face(0), face(1), face(2)];
};

export type DemoLabel =
  "average" | "best" | "perPoint" | "songBpi" | "totalBpi" | "unplayed";
export interface DemoLabels extends Record<DemoLabel, string> {
  points: (n: number) => string;
  rank: (n: number) => string;
}

export interface BpiDemoOptions {
  canvas: HTMLCanvasElement;
  labels: DemoLabels;
  /** 何番目の説明を描くか */
  step: number;
  /** 動きが最後まで進んだら true、最初に戻したら false を渡す */
  onEnd: (isEnded: boolean) => void;
}

interface Pen {
  c: CanvasRenderingContext2D;
  w: number;
  h: number;
  labels: DemoLabels;
}

const text = (
  { c }: Pen,
  value: string,
  x: number,
  y: number,
  size: number,
  {
    color = INK,
    align = "left" as CanvasTextAlign,
    weight = size > 16 ? 800 : 700,
  } = {},
) => {
  c.font = `${weight} ${size}px Inter,"Noto Sans JP","Noto Sans TC","Noto Sans KR",sans-serif`;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(value, x, y);
};

/** ブロックの奥行き（縦）が、横幅の何倍に見えるか */
const TILT = 0.42;
const path = (c: CanvasRenderingContext2D, points: [number, number][]) => {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
};
/**
 * 斜め上から見たブロック
 * @param x 底面の中心
 * @param y 底面の中心
 * @param a 底面の横幅の半分
 */
const block = (
  { c }: Pen,
  x: number,
  y: number,
  a: number,
  height: number,
  faces: Faces,
) => {
  const b = a * TILT;
  const top = y - height;
  const side = (dir: 1 | -1): [number, number][] => [
    [x + a * dir, y],
    [x, y + b],
    [x, top + b],
    [x + a * dir, top],
  ];
  const lid: [number, number][] = [
    [x - a, top],
    [x, top - b],
    [x + a, top],
    [x, top + b],
  ];
  [lid, side(-1), side(1)].forEach((points, i) => {
    path(c, points);
    c.fillStyle = rgb(faces[i]);
    c.fill();
  });
};

/** 皆伝平均を底、歴代全一を天井にした箱に、自分の BPI まで積もる */
const drawScale = (pen: Pen, t: number) => {
  const { c, w, h, labels } = pen;
  const a = Math.min(110, w * 0.18);
  const b = a * TILT;
  const x = a + 2;
  const bottom = h - b - 4;
  const ceiling = b + 14;
  const full = bottom - ceiling;
  const bpi = MY_BPI * glide(t - 0.3, 3.6);
  const top = bottom - (full * bpi) / 100;
  block(pen, x, bottom, a, bottom - top, BLUE);

  c.strokeStyle = FRAME;
  c.lineWidth = 1.5;
  c.lineJoin = "round";
  path(c, [
    [x - a, top],
    [x - a, ceiling],
    [x, ceiling - b],
    [x + a, ceiling],
    [x + a, top],
  ]);
  c.moveTo(x - a, ceiling);
  c.lineTo(x, ceiling + b);
  c.lineTo(x + a, ceiling);
  c.moveTo(x, ceiling + b);
  c.lineTo(x, top + b);
  c.stroke();

  const left = x + a + 18;
  const size = Math.min(96, w * 0.19);
  text(pen, "100", left, ceiling + 7, 20);
  text(pen, labels.best, left + 44, ceiling + 6, 14, { color: MUTED });
  text(pen, "0", left, bottom + 7, 20);
  text(pen, labels.average, left + 20, bottom + 6, 14, { color: MUTED });
  const numberY = bottom - (full * MY_BPI) / 100 + size * 0.2;
  text(pen, bpi.toFixed(1), left - 3, numberY, size, { color: rgb(BLUE[0]) });
  const rank = BpiCalculator.estimateRankFromBpi(Number(bpi.toFixed(1)));
  text(pen, labels.rank(rank), left, numberY + 25, 18);
};

interface Column {
  name: string;
  /** 名前の下に添える小さな文字 */
  note?: string;
  value: string;
  /** 天井を 1 とした高さ */
  height: number;
}
/** 4 本のブロックを並べる。最後の 1 本だけ色を変える */
const drawColumns = (pen: Pen, caption: string, columns: Column[]) => {
  const { w, h } = pen;
  const column = w / columns.length;
  const a = Math.min(column * 0.43, 62);
  const noteSpace = columns.some(({ note }) => note) ? 20 : 0;
  const bottom = h - 34 - noteSpace - a * TILT;
  // 右上のリプレイボタンの下に、いちばん高い数字が来るだけ空ける
  const full = bottom - a * TILT - 82;
  columns.forEach(({ name, note, value, height }, i) => {
    const last = i === columns.length - 1;
    const x = column * (i + 0.5);
    const tall = 3 + full * Math.max(0, height);
    block(pen, x, bottom, a, tall, last ? CORAL : BLUE);
    const y = bottom - tall - a * TILT - 10;
    const size = Math.min(last ? 34 : 26, column * (last ? 0.38 : 0.3));
    text(pen, value, x, y, size, { align: "center" });
    const nameY = h - 6 - noteSpace;
    text(pen, name, x, nameY, note ? 15 : 14, {
      color: note ? INK : MUTED,
      align: "center",
    });
    if (note) text(pen, note, x, h - 6, 13, { color: MUTED, align: "center" });
  });
  text(pen, caption, 0, 18, 16, { color: rgb(BLUE[0]) });
};

/** 全曲が AAA から MAX- へ動き始める秒 */
const ADVANCE_AT = 2;
/** 同じ DJ LEVEL でも、曲によって BPI の高さが違う。大きく伸びる曲ほどゆっくり動く */
const drawSongs = (pen: Pen, t: number) =>
  drawColumns(
    pen,
    t < ADVANCE_AT ? "AAA" : "MAX-",
    RANK_SONGS.map(({ title, aaa, maxMinus }, i) => {
      const gain = maxMinus - aaa;
      const bpi =
        aaa * glide(t - 0.2 - i * 0.08, 7 - Math.abs(aaa) * 0.03) +
        gain * glide(t - ADVANCE_AT - i * 0.08, 7 - gain * 0.08);
      return { name: title, value: bpi.toFixed(1), height: bpi / 90.5 };
    }),
  );

/** 「AAA+139」「MAX-9」のような、DJ LEVEL からの差 */
const rankOf = (score: number) =>
  (["label", "value"] as const)
    .map((output) =>
      getDJRank(score, AA_MAX_SCORE, { mode: "current", output }),
    )
    .join("");
/** 同じ 1 点でも、スコアが高いほど BPI が大きく上がる。左から順に伸びる */
const drawPoints = (pen: Pen, t: number) =>
  drawColumns(
    pen,
    pen.labels.perPoint,
    POINT_GAINS.map(({ score, gain }, i) => {
      const now = gain * glide(t - 0.3 - i * 0.55, 6 - gain * 0.8);
      return {
        name: rankOf(score),
        note: pen.labels.points(score),
        value: `+${now.toFixed(2)}`,
        height: now / 3.01,
      };
    }),
  );

/** 未プレイの穴を埋め始める秒と、高さをそろえ始める秒 */
const FILL_AT = 2.1;
const LEVEL_AT = 4.3;
/** 未プレイの穴を推定のブロックで埋めてから、全曲が総合 BPI の高さにそろう */
const drawTotal = (pen: Pen, t: number) => {
  const { c, w, h, labels } = pen;
  const side = COLUMNS + ROWS;
  const a = Math.min(w / side, 50, (h - 84) / (side * TILT + 1.9));
  const b = a * TILT;
  const x0 = w / 2 - ((COLUMNS - ROWS) / 2) * a;
  const y0 = h - 4 - (side - 1) * b;
  for (const { i, j, played, bpi } of SONGS) {
    const [x, y] = [x0 + (i - j) * a, y0 + (i + j) * b];
    const start = played ? 0.1 + (i + j) * 0.05 : FILL_AT + i * 0.09;
    const far = Math.hypot(i - COLUMNS / 2, j - ROWS / 2);
    const level = glide(t - LEVEL_AT - far * 0.06, 4.6);
    const scale = a * 0.032;
    const rise = glide(t - start, 5);
    if (!played && rise < 1) {
      // 奥のブロックの側面を暗く覆い、まわりより低い穴に見せる
      const rim = y - PIT_RIM * scale;
      c.globalAlpha = 0.86 * (1 - rise);
      path(c, [
        [x - a, y],
        [x - a, rim],
        [x, rim - b],
        [x + a, rim],
        [x + a, y],
        [x, y + b],
      ]);
      c.fillStyle = PIT;
      c.fill();
      c.globalAlpha = 1 - rise;
      c.strokeStyle = rgb(PALE[0]);
      c.lineWidth = 1.5;
      c.setLineDash([4, 4]);
      path(c, [
        [x - a * 0.86, rim],
        [x, rim - b * 0.86],
        [x + a * 0.86, rim],
        [x, rim + b * 0.86],
      ]);
      c.closePath();
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
      if (rise === 0) continue;
    }
    const height = mix(bpi * rise, TOTAL_BPI, level) * scale;
    const faces = played
      ? blend(BLUE, CORAL, level)
      : blend(PALE, PALE_CORAL, level);
    block(pen, x, y, a * 0.95, 2 + height, faces);
  }
  const caption = (value: string, color: Rgb) =>
    text(pen, value, 0, 18, 16, { color: rgb(color) });
  if (t < FILL_AT) return caption(labels.songBpi, BLUE[0]);
  if (t < LEVEL_AT) return caption(labels.unplayed, PALE[0]);
  caption(labels.totalBpi, CORAL[0]);
  const size = Math.min(60, w * 0.13);
  const total = TOTAL_BPI * glide(t - LEVEL_AT, 4.6);
  c.globalAlpha = clamp01((t - LEVEL_AT) / 0.3);
  text(pen, total.toFixed(2), -2, 28 + size * 0.76, size);
  c.globalAlpha = 1;
};

/** 説明ごとの描き方と、動き終わる秒 */
const SCENES = [
  { draw: drawScale, length: 4 },
  { draw: drawSongs, length: 5.4 },
  { draw: drawPoints, length: 5.4 },
  { draw: drawTotal, length: 7.8 },
] as const;

/** 図のうち、これだけ画面に入ったら動かす割合 */
const VISIBLE_RATIO = 0.6;

export interface BpiDemo {
  /** 主役の間だけ続きから動かす。最後まで進んだら、その姿のまま止めておく */
  setMain: (isMain: boolean) => void;
  /** 最初から 1 回だけ動かす */
  replay: () => void;
  stop: () => void;
}

/** BPI の説明の図を 1 つ描く */
export const startBpiDemo = ({
  canvas,
  labels,
  step,
  onEnd,
}: BpiDemoOptions): BpiDemo => {
  const c = canvas.getContext("2d");
  if (!c) return { setMain: () => {}, replay: () => {}, stop: () => {} };
  const { draw, length } = SCENES[step];
  let time = prefersReducedMotion() ? length : 0;
  let pause: (() => void) | undefined;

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
    draw({ c, w, h, labels }, time);
  };
  const setMain = (isMain: boolean) => {
    pause?.();
    pause = undefined;
    if (!isMain || time >= length) return;
    pause = playWhileVisible(canvas, VISIBLE_RATIO, (seconds) => {
      time = Math.min(length, time + seconds);
      paint();
      if (time < length) return;
      setMain(false);
      onEnd(true);
    });
  };

  let stopped = false;
  const observer = new ResizeObserver(paint);
  observer.observe(canvas);
  void document.fonts.ready.then(() => {
    if (!stopped) paint();
  });
  return {
    setMain,
    replay: () => {
      time = 0;
      onEnd(false);
      paint();
      setMain(true);
    },
    stop: () => {
      stopped = true;
      onEnd(false);
      observer.disconnect();
      pause?.();
    },
  };
};
