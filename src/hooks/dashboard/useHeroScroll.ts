import { useEffect, useState, type RefObject } from "react";
import { findAppScroller } from "@/utils/common/appScroller";

/** 本文の角丸が総合BPIの面に重なっている高さ（px） */
const OVERLAP = 20;

/**
 * 総合BPIの面が、上がってくる本文にどれだけ隠れたかを見る。割合は --gone（0〜1）で stage に付ける。
 *
 * @returns 絞り込みの帯が上に張り付いているか、背景の推移を描くか
 */
export function useHeroScroll(
  stage: RefObject<HTMLElement | null>,
  hero: RefObject<HTMLElement | null>,
  bar: RefObject<HTMLElement | null>,
) {
  const [isStuck, setIsStuck] = useState(false);
  const [isTrailOn, setIsTrailOn] = useState(true);

  useEffect(() => {
    const el = stage.current;
    const scroller = findAppScroller(el);
    if (!el || !scroller) return;
    const update = () => {
      if (!hero.current || !bar.current) return;
      const top =
        bar.current.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top;
      const height = hero.current.clientHeight - OVERLAP;
      const gone = Math.max(0, Math.min(1, 1 - top / (height * 0.75)));
      el.style.setProperty("--gone", String(gone));
      setIsStuck(top <= 1);
      // 本文に隠れたら消し、一番上に戻ったら描き直す
      setIsTrailOn((on) =>
        on ? scroller.scrollTop < height * 0.6 : scroller.scrollTop < 24,
      );
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, [stage, hero, bar]);

  return { isStuck, isTrailOn };
}
