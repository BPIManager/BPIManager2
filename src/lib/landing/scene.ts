import {
  NARROW_PX,
  keyframes,
  prefersReducedMotion,
  segment,
  type Keyframe,
} from "@/lib/landing/motion";
import { LAST_SCENE, sceneProgress } from "@/lib/landing/navigation";

/** スマホの中の画面。場面 1 から順に並ぶ */
export const PANES = [
  "dash",
  "tendency",
  "rivals",
  "compare",
  "arena",
  "logs",
] as const;

/** 画面の画像から切り出すカード。y・h は 390px 幅の画面での位置 */
interface Card {
  y: number;
  h: number;
}
/** スマホの画面から手前に浮き上がるカード */
interface LiftCard extends Card {
  pane: number;
  /** 浮き上がる場面 */
  at: number;
  /** 手前に来る順。大きいほど遅れて出て、速く流れる */
  delay: number;
  scale: number;
}
/** スマホの後ろから画面いっぱいに広がる、ダッシュボードのカード */
interface BurstCard extends Card {
  /** PC での列。±1 が内側、±2 が外側 */
  column: -2 | -1 | 1 | 2;
  /** スマホでの列。無ければスマホでは出さない */
  narrowColumn?: 0 | 1;
}

const lift = (
  at: number,
  y: number,
  h: number,
  delay: number,
  scale: number,
): LiftCard => ({ pane: at - 1, at, y, h, delay, scale });

export const LIFT_CARDS: readonly LiftCard[] = [
  lift(2, 1571, 84, 0, 1.26),
  lift(2, 1667, 84, 0.05, 1.26),
  lift(2, 1763, 84, 0.1, 1.26),
  lift(3, 289, 192, 0, 1.22),
  lift(3, 497, 192, 0.05, 1.22),
  lift(4, 816, 161, 0, 1.24),
  lift(4, 989, 492, 0.06, 1.12),
  lift(5, 389, 342, 0, 1.26),
  lift(6, 664.5, 155, 0, 1.24),
  lift(6, 836.5, 155, 0.05, 1.24),
  lift(6, 1008.5, 155, 0.1, 1.24),
];

export const BURST_CARDS: readonly BurstCard[] = [
  { y: 1998, h: 387, column: -1, narrowColumn: 0 },
  { y: 1046, h: 275, column: -1 },
  { y: 760, h: 275, column: -1 },
  { y: 3285, h: 531, column: 1, narrowColumn: 1 },
  { y: 2769, h: 505, column: 1 },
  { y: 490, h: 258, column: -2, narrowColumn: 1 },
  { y: 1620, h: 367, column: -2, narrowColumn: 0 },
  { y: 2397, h: 360, column: -2 },
  { y: 1333, h: 275, column: 2 },
  { y: 4113, h: 453, column: 2 },
];

/** 各画面が右から入ってくる位置 */
const PANE_ENTER = [-9, 1.46, 2.42, 3.42, 4.42, 5.42];
/** 各画面を下へ送る量 */
const PANE_SCROLL: readonly (readonly Keyframe[])[] = [
  [[0, 0]],
  [
    [1.46, 0],
    [1.7, 0],
    [1.98, 1130],
  ],
  [
    [2.4, 0],
    [3, 70],
    [3.4, 90],
  ],
  [
    [3.42, 560],
    [4, 640],
  ],
  [
    [4.42, 0],
    [5, 150],
  ],
  [
    [5.42, 0],
    [5.95, 480],
    [6.4, 500],
  ],
];

const SCREEN_W = 390;
const SCREEN_H = 800;
const BEZEL = 9;
const CARD_W = 366;
const CARD_X = 12;
const HEADER_H = 64;
/** 場面全体の長さ（画面の高さの何倍か） */
const TRACK_SCREENS = 7.4;
const BURST_TOP: Record<BurstCard["column"], number> = {
  [-2]: 34,
  [-1]: 90,
  1: 90,
  2: 58,
};
const RING = "rgba(70,83,109,.8)";

interface Layout {
  width: number;
  height: number;
  narrow: boolean;
  /** 390px 幅の画面の 1px が、実際に何 px か */
  unit: number;
  phoneWidth: number;
  /** 各場面の文の下端 */
  textBottom: number[];
  burst: ({ x: number; top: number; scale: number } | null)[];
}

const all = (root: HTMLElement, selector: string) => [
  ...root.querySelectorAll<HTMLElement>(selector),
];

/**
 * スクロールに合わせて、スマホ・カード・文を動かす。中の要素は data-scene の値で探す
 * @returns 止める関数
 */
export const startScene = (track: HTMLElement): (() => void) => {
  const stage = track.firstElementChild as HTMLElement;
  const cam = all(stage, '[data-scene="camera"]')[0];
  const phone = all(stage, '[data-scene="phone"]')[0];
  const panes = all(stage, '[data-scene="pane"]');
  const texts = all(stage, '[data-scene="text"]');
  const lifts = all(stage, '[data-scene="lift"]');
  const bursts = all(stage, '[data-scene="burst"]');

  let layout: Layout;
  let trackBase = { width: 0, height: 0 };
  let drawn = -1;
  let frame = 0;

  // アドレスバーの出入りで高さが変わるたびに伸び縮みすると移動先がずれるため、長さは px で固定する
  const fixTrackHeight = () => {
    const width = window.innerWidth;
    const height = stage.clientHeight;
    const { width: w, height: h } = trackBase;
    if (width === w && Math.abs(height - h) <= h * 0.3) return;
    trackBase = { width, height };
    track.style.height = `${height * TRACK_SCREENS}px`;
  };

  const measure = () => {
    fixTrackHeight();
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const narrow = width <= NARROW_PX;
    const phoneHeight = narrow
      ? (Math.min(width * 0.8, height * 0.44) * SCREEN_H) / SCREEN_W
      : Math.min(height * 0.84, width * 0.56);
    const phoneWidth = (phoneHeight * SCREEN_W) / SCREEN_H;
    const unit = phoneWidth / SCREEN_W;
    stage.style.setProperty("--u", `${unit}px`);
    phone.style.left = `${-(SCREEN_W / 2 + BEZEL) * unit}px`;
    phone.style.top = `${-(SCREEN_H / 2 + BEZEL) * unit}px`;

    const place = (el: HTMLElement, card: Card) => {
      el.style.width = `${CARD_W * unit}px`;
      el.style.height = `${card.h * unit}px`;
      const image = el.firstElementChild as HTMLElement;
      image.style.left = `${-CARD_X * unit}px`;
      image.style.top = `${-(card.y - HEADER_H) * unit}px`;
    };
    lifts.forEach((el, i) => place(el, LIFT_CARDS[i]));
    bursts.forEach((el, i) => place(el, BURST_CARDS[i]));

    const textBottom = texts.map((el) => el.offsetTop + el.offsetHeight);
    layout = {
      width,
      height,
      narrow,
      unit,
      phoneWidth,
      textBottom,
      burst: stackBurst(width, height, unit, phoneWidth, narrow, textBottom[1]),
    };
    drawn = -1;
  };

  const draw = (p: number) => {
    const {
      width: W,
      height: H,
      narrow,
      unit,
      phoneWidth,
      textBottom,
    } = layout;
    const phoneOuter = (phoneWidth * (SCREEN_H + BEZEL * 2)) / SCREEN_W;
    const homeY = H * 0.54;
    const cx =
      W *
      (narrow
        ? 0.5
        : keyframes(p, [
            [0, 0.73],
            [0.12, 0.73],
            [0.56, 0.5],
            [1.42, 0.5],
            [1.86, 0.7],
          ]));
    const firstY = narrow
      ? Math.max(textBottom[0] + 30, H - phoneWidth * 0.74) + phoneOuter / 2
      : homeY + H * 0.02;
    const dashY =
      (narrow ? H * 0.76 : Math.max(300, H * 0.375)) + phoneOuter / 2;
    const belowText = (i: number) => textBottom[i] + 22 + phoneOuter / 2;
    const cy = keyframes(p, [
      [0, firstY],
      [0.12, firstY],
      [0.56, dashY],
      [1.42, dashY],
      ...(narrow
        ? [2, 3, 4, 5, 6].flatMap((i): Keyframe[] => [
            [i - 0.16, belowText(i)],
            [i + 0.36, belowText(i)],
          ])
        : ([
            [1.86, homeY],
            [6, homeY - H * 0.015],
          ] as Keyframe[])),
    ]);
    const tilt = (from: number) =>
      keyframes(p, [
        [0, from],
        [0.5, 0],
      ]);
    cam.style.transform = `translate(${cx}px,${cy}px)`;
    phone.style.transform = `rotateX(${tilt(narrow ? 16 : 9)}deg) rotateY(${tilt(narrow ? -14 : -22)}deg) rotate(${tilt(narrow ? 4 : 5)}deg)`;

    // 傾向の画面は、スマホでは見せたいカードが下端に来るところまで送る
    const tendencyScroll = (1965 - (H - textBottom[2] - 22) / unit) / 1130;
    const scrolls = PANE_SCROLL.map(
      (frames, i) =>
        keyframes(p, frames) * (narrow && i === 1 ? tendencyScroll : 1),
    );
    const enters = PANE_ENTER.map((at) => segment(p, at, at + 0.34));
    panes.forEach((el, i) => {
      const x = 1 - enters[i] - (enters[i + 1] ?? 0);
      el.style.transform = `translateX(${x * SCREEN_W * unit}px)`;
      el.style.visibility = Math.abs(x) < 0.999 ? "visible" : "hidden";
      for (const child of all(el, "img"))
        child.style.transform = `translateY(${-scrolls[i] * unit}px)`;
    });

    lifts.forEach((el, i) => {
      const card = LIFT_CARDS[i];
      const last = card.at === LAST_SCENE;
      const start = card.at - (last ? 0.24 : 0.14) + card.delay;
      const k = last
        ? segment(p, start, start + 0.14)
        : Math.min(
            segment(p, start, start + 0.3),
            1 - segment(p, card.at + 0.24 - card.delay / 2, card.at + 0.4),
          );
      el.style.visibility = k > 0 ? "visible" : "hidden";
      if (k <= 0) return;
      const w = CARD_W * unit;
      const h = card.h * unit;
      const x0 = cx + (-SCREEN_W / 2 + CARD_X) * unit;
      const y0 = cy + (-SCREEN_H / 2 + card.y - scrolls[card.pane]) * unit;
      const scale = narrow
        ? Math.min(card.scale * 1.06, (W - 24) / w)
        : card.scale;
      const x1 =
        cx - (w * scale) / 2 - (narrow ? 0 : w * (0.12 - card.delay * 2.2));
      const middle = y0 + h / 2;
      const drift = (card.at + 0.2 - p) * H * (0.05 + card.delay * 1.1);
      const y1 =
        middle +
        (middle - H * 0.55) * (scale - 1) * 0.9 -
        (h * scale) / 2 +
        drift;
      el.style.transform = `translate(${x0 + (x1 - x0) * k}px,${y0 + (y1 - y0) * k}px) scale(${1 + (scale - 1) * k})`;
      el.style.boxShadow = `0 ${24 * k * unit}px ${60 * k * unit}px rgba(0,3,12,${0.75 * k}),0 0 0 ${1.2 * unit}px rgba(70,83,109,${0.8 * k})`;
    });

    bursts.forEach((el, i) => {
      const card = BURST_CARDS[i];
      const spot = layout.burst[i];
      const wait = (i % 5) * 0.022;
      const k = spot
        ? Math.min(
            segment(p, 0.4 + wait, 0.74 + wait),
            1 - segment(p, 1.4 + wait, 1.68),
          )
        : 0;
      el.style.visibility = k > 0.002 ? "visible" : "hidden";
      if (!spot || k <= 0.002) return;
      const w = CARD_W * unit;
      const h = card.h * unit;
      const scale = ((phoneWidth * 0.86) / w) * (1 - k) + spot.scale * k;
      const speed = narrow ? 0.03 : Math.abs(card.column) > 1 ? 0.3 : 0.05;
      const x = spot.x + (spot.scale * w) / 2;
      const y = spot.top + (spot.scale * h) / 2 + (1.1 - p) * H * speed;
      el.style.transform = `translate(${cx + (x - cx) * k - (w * scale) / 2}px,${cy + (y - cy) * k - (h * scale) / 2}px) scale(${scale})`;
      el.style.boxShadow = `0 0 0 ${1.2 * unit}px ${RING}`;
    });

    texts.forEach((el, i) => {
      const d = p - i;
      const opacity = textIn(d, i) * textOut(d, i);
      const pinned = narrow || i === 1;
      el.style.opacity = String(opacity);
      el.style.visibility = opacity > 0.01 ? "visible" : "hidden";
      el.style.transform = `translateY(calc(${pinned ? "0px" : "-50%"} + ${-d * H * (pinned ? 0.05 : 0.16)}px))`;
    });
  };

  const tick = () => {
    const progress = sceneProgress(track);
    // 動きを減らす設定では、途中の姿を見せずに場面を切り替える
    const p = prefersReducedMotion() ? Math.round(progress) : progress;
    if (p !== drawn) {
      draw(p);
      drawn = p;
    }
    frame = requestAnimationFrame(tick);
  };

  measure();
  tick();
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  // 書体の読み込みや言語の切り替えで文の高さが変わると、スマホの位置も変わる
  texts.forEach((el) => observer.observe(el));
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
};

/** 広がったカードを、列ごとに上から積む */
const stackBurst = (
  width: number,
  height: number,
  unit: number,
  phoneWidth: number,
  narrow: boolean,
  textBottom: number,
): Layout["burst"] => {
  const gap = narrow ? 8 : 18;
  const cardWidth = narrow
    ? (width - 20 - gap) / 2
    : Math.min(width * 0.24, height * 0.385);
  const scale = cardWidth / (CARD_W * unit);
  const wideTop = { ...BURST_TOP };
  const narrowTop = [textBottom + 18, textBottom + 18];
  return BURST_CARDS.map((card) => {
    const h = card.h * unit * scale;
    if (narrow) {
      const col = card.narrowColumn;
      if (col === undefined) return null;
      const top = narrowTop[col];
      narrowTop[col] += h + gap;
      return { x: 10 + col * (cardWidth + gap), top, scale };
    }
    const edge =
      phoneWidth / 2 +
      BEZEL * unit +
      30 +
      (Math.abs(card.column) - 1) * (cardWidth + gap);
    const top = wideTop[card.column];
    wideTop[card.column] += h + gap;
    const x = width / 2 + (card.column < 0 ? -edge - cardWidth : edge);
    return { x, top, scale };
  });
};

const textIn = (d: number, i: number) => {
  if (i === 0) return 1;
  if (i === 1) return segment(d, -0.3, -0.16);
  return i === 2 ? segment(d, -0.34, -0.12) : segment(d, -0.46, -0.2);
};
const textOut = (d: number, i: number) => {
  if (i === LAST_SCENE) return 1;
  if (i === 0) return 1 - segment(d, 0.12, 0.4);
  return i === 1 ? 1 - segment(d, 0.3, 0.42) : 1 - segment(d, 0.28, 0.5);
};
