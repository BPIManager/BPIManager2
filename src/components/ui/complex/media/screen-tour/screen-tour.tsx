import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { clamp01 } from "@/lib/landing/motion";
import { cn } from "@/lib/utils";
import {
  fingerAt,
  from,
  layoutShots,
  noteRoom,
  TOUR_WIDTH,
  type Tour,
  type TourNote,
} from "./timeline";
import { useClip } from "./use-clip";

export interface ScreenTourProps {
  tour: Tour;
  /** 見えている間だけ true。false から true になると最初から再生する */
  active: boolean;
  /** 画像を読み込むか（隣のページまで先に読む） */
  load: boolean;
  replayLabel: string;
}

/** 実際の画面の画像を送りながら、押すところとフキダシで使い方を見せる。1 回で止まる */
export default function ScreenTour({
  tour,
  active,
  load,
  replayLabel,
}: ScreenTourProps) {
  const { time, isEnded, replay } = useClip(active, tour.seconds);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: TOUR_WIDTH, height: 480 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setSize({ width: el.clientWidth, height: el.clientHeight }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = (size.width || TOUR_WIDTH) / TOUR_WIDTH;
  const view = size.height / scale;
  const shots = layoutShots(tour, time, view);
  const now = shots.findLast((s) => time >= s.start) ?? shots[0];
  const finger =
    active && !isEnded && tour.taps ? fingerAt(tour.taps, time) : null;
  const { mark } = tour;

  return (
    <div
      ref={box}
      className="relative h-[clamp(8rem,80svh-20.75rem,31rem)] w-full overflow-hidden rounded-xl bg-bpim-bg md:h-[clamp(8rem,85svh-20.5rem,31rem)]"
    >
      <div
        aria-hidden
        className="absolute top-0 left-0 w-97.5 origin-top-left"
        style={{ height: view, transform: `scale(${scale})` }}
      >
        {load &&
          shots.map((s) => (
            <div
              key={s.src}
              className="absolute inset-0"
              style={{ opacity: s.opacity }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- 用意した大きさのまま、位置を毎フレーム動かす */}
              <img
                src={s.src}
                alt=""
                className="absolute top-0 left-0 w-full max-w-none will-change-transform"
                style={{ transform: `translateY(${s.top}px)` }}
              />
            </div>
          ))}
        {mark && time >= mark.at && (
          <span
            className="absolute rounded-xl border-2 border-white shadow-[0_0_0_2000px_rgb(0_0_0/0.45)]"
            style={{
              left: mark.x,
              top: mark.y + now.top,
              width: mark.w,
              height: mark.h,
              opacity: from(time, mark.at, 8),
            }}
          />
        )}
        {tour.notes?.map((note) => (
          <Note
            key={note.text}
            note={note}
            time={time}
            top={note.y + now.top}
            // 画像の下端に近く、下に入らないときだけ上に出す
            above={note.y > now.height - noteRoom(note.text)}
          />
        ))}
        {finger && (
          <span
            className="absolute z-20"
            style={{
              left: finger.x,
              top: finger.y + now.top,
              opacity: finger.opacity,
            }}
          >
            <span
              className="absolute -m-7 h-14 w-14 rounded-full border-2 border-white"
              style={{
                transform: `scale(${0.4 + finger.wave * 0.8})`,
                opacity: 1 - finger.wave,
              }}
            />
            <span
              className="absolute -m-4 h-8 w-8 rounded-full border-2 border-white bg-white/50 shadow-lg shadow-black/60"
              style={{ transform: `scale(${1 - finger.press * 0.25})` }}
            />
          </span>
        )}
      </div>
      <button
        type="button"
        aria-label={replayLabel}
        title={replayLabel}
        onClick={replay}
        disabled={!isEnded}
        className={cn(
          "absolute right-2 bottom-2 z-30 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-bpim-overlay text-bpim-text shadow-lg shadow-black/50 transition-opacity duration-300 outline-none focus-visible:ring-2 focus-visible:ring-bpim-text motion-reduce:hidden",
          !isEnded && "pointer-events-none opacity-0",
        )}
      >
        <RotateCcw className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}

interface NoteProps {
  note: TourNote;
  time: number;
  top: number;
  above: boolean;
}

const Note = ({ note, time, top, above }: NoteProps) => {
  const fade = note.to === undefined ? 1 : 1 - clamp01((time - note.to) / 0.2);
  const opacity = time < note.from ? 0 : from(time, note.from, 10) * fade;
  if (!opacity) return null;
  return (
    <span className="absolute left-0 z-10 w-full" style={{ top, opacity }}>
      <span
        className={cn(
          "absolute h-3 w-3 -translate-x-1/2 rotate-45 bg-white",
          above ? "-top-5" : "top-2",
        )}
        style={{ left: note.x }}
      />
      <span
        className={cn(
          "absolute rounded-lg bg-white px-3 py-1.5 text-[15px] font-bold whitespace-pre text-black shadow-lg shadow-black/60",
          above ? "bottom-3" : "top-3",
        )}
        style={{
          left: note.x,
          transform: `translateX(${-Math.round((note.x / TOUR_WIDTH) * 100)}%)`,
        }}
      >
        {note.text}
      </span>
    </span>
  );
};
