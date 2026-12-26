import { useEffect, useState, type RefObject } from "react";
import { findAppScroller } from "@/utils/common/appScroller";

/**
 * 要素が画面の近くにあるか。一度でも近づいたかも返す（中身を作る・取り直すきっかけに使う）。
 *
 * @param margin - 画面の外でも「近い」とみなす距離（px）
 */
export function useNearView(ref: RefObject<HTMLElement | null>, margin = 400) {
  const [isNear, setIsNear] = useState(false);
  const [wasNear, setWasNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = (near: boolean) => {
      setIsNear(near);
      if (near) setWasNear(true);
    };
    if (typeof IntersectionObserver === "undefined") {
      update(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        // 中身が空で畳まれている要素は交差しない。条件が変われば中身が出るので、近いものとして扱う
        update(entry.isIntersecting || entry.boundingClientRect.height === 0);
      },
      // rootMargin は、スクロールする入れ物を root にしないと効かない
      { root: findAppScroller(el), rootMargin: `${margin}px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, margin]);

  return { isNear, wasNear };
}
