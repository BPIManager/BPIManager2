import { clamp01, glide } from "@/lib/landing/motion";

/** 画像・押すところ・フキダシの位置は、幅 390px の画面での px で書く */
export const TOUR_WIDTH = 390;

export interface TourShot {
  /** 画像の URL */
  src: string;
  height: number;
  /** この画像に切り替わる秒 */
  at?: number;
  /** 送る先 [秒, 画像の中の位置] */
  scroll?: [seconds: number, y: number][];
}

export interface TourNote {
  from: number;
  /** 消える秒。省くと最後まで出しておく */
  to?: number;
  /** 指す先。画像の中の位置 */
  x: number;
  y: number;
  /** \n で改行できる */
  text: string;
}

export interface Tour {
  seconds: number;
  shots: TourShot[];
  /** 押すところ。y は、そのとき出ている画像の中の位置 */
  taps?: [seconds: number, x: number, y: number][];
  /** 囲んで見せるところ */
  mark?: { at: number; x: number; y: number; w: number; h: number };
  notes?: TourNote[];
}

/** at 秒から動き出し、行き過ぎずに 1 で止まる */
export const from = (time: number, at: number, speed: number) =>
  glide(time - at, speed);

/** フキダシを、指す先の下に出すのに要る高さ */
export const noteRoom = (text: string) => 42 + text.split("\n").length * 22;

/**
 * time 秒での、各画像の上端の位置と濃さ
 * @param view 見えている高さ（幅 390px 換算）。押すところ・囲み・フキダシが入らないときは、見える位置まで送る
 */
export function layoutShots(tour: Tour, time: number, view: number) {
  return tour.shots.map((shot, i) => {
    const start = shot.at ?? 0;
    const end = tour.shots[i + 1]?.at ?? Infinity;
    const isMine = (at: number) => at >= start && at < end;
    const keys = [...(shot.scroll ?? [])];
    const positionAt = (at: number) =>
      keys
        .filter(([k]) => k <= at)
        .sort((a, b) => a[0] - b[0])
        .at(-1)?.[1] ?? 0;

    tour.taps?.forEach(([at, , y]) => {
      if (isMine(at) && y > view - 40) keys.push([at - 1, y - view + 60]);
    });
    tour.notes?.forEach((note) => {
      if (!isMine(note.from)) return;
      const room = noteRoom(note.text);
      if (note.y > positionAt(note.from) + view - room)
        keys.push([note.from - 0.5, note.y - view + room + 2]);
    });
    if (tour.mark && isMine(tour.mark.at)) {
      const bottom = tour.mark.y + tour.mark.h;
      if (bottom > positionAt(tour.mark.at) + view - 10)
        keys.push([tour.mark.at - 0.6, bottom - view + 24]);
    }

    const limit = Math.max(0, shot.height - view);
    let y = 0;
    let previous = 0;
    keys
      .sort((a, b) => a[0] - b[0])
      .forEach(([at, to]) => {
        const next = Math.min(limit, Math.max(0, to));
        // 切り替わる瞬間の送り先には、動かさずに置く
        y += (next - previous) * (at === shot.at ? 1 : from(time, at, 6));
        previous = next;
      });

    return {
      ...shot,
      start,
      /** 画面より短い画像は、縦の中央に置く */
      top: shot.height < view ? (view - shot.height) / 2 : -y,
      opacity: start ? clamp01((time - start) / 0.25) : 1,
    };
  });
}

/** time 秒での、画面を押す指の位置・沈み込み・波紋。もう押さなければ null */
export function fingerAt(taps: NonNullable<Tour["taps"]>, time: number) {
  const i = taps.findIndex(([at]) => time < at + 0.35);
  if (i < 0) return null;
  const [at, x, y] = taps[i];
  const [, startX, startY] = taps[i - 1] ?? [0, 300, y + 150];
  const go = from(time, at - 0.85, 8);
  return {
    x: startX + (x - startX) * go,
    y: startY + (y - startY) * go,
    opacity: clamp01((time - at + 0.9) / 0.25),
    press: clamp01(1 - Math.abs(time - at) / 0.16),
    wave: time >= at ? clamp01((time - at) / 0.35) : 1,
  };
}
