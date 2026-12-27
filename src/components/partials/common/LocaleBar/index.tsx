"use client";

import { useEffect, useRef, useState } from "react";
import LocaleBar from "@/components/ui/complex/navigation/locale-bar/locale-bar";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Locale } from "@/lib/i18n/translations";
import { safeGetItem, safeSetItem } from "@/utils/common/safeStorage";

const DISMISSED_KEY = "bpim2-locale-modal-dismissed";
/** 帯の高さ。画面の下端まで使うページは、この分だけ中身を上げる */
const HEIGHT_VAR = "--locale-bar";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "ja", label: "日本語" },
  { value: "en", label: "English" },
  { value: "zh-TW", label: "繁體中文" },
  { value: "ko", label: "한국어" },
];

/** スクロールしたのがページ本体ならその位置、中の一覧などなら null */
const pageScrollTop = (target: EventTarget | null): number | null => {
  if (target === document) return window.scrollY;
  return target instanceof HTMLElement && target.dataset.slot === "app-scroll"
    ? target.scrollTop
    : null;
};

/** ブラウザが日本語以外の人に、初回だけ画面の下端で言語を選んでもらう */
const LocaleBarContainer = () => {
  const { setLocale } = useTranslation();
  const barRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"unknown" | "open" | "closed">("unknown");
  const [atTop, setAtTop] = useState(true);
  const open = state === "open";

  useEffect(() => {
    if (safeGetItem(DISMISSED_KEY)) return;
    const primary = navigator.languages?.[0] ?? navigator.language ?? "ja";
    // navigator・localStorage は SSR で無いため、hydration 後に判定する
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!primary.startsWith("ja")) setState("open");
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    if (!open || !bar) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty(HEIGHT_VAR, `${bar.offsetHeight}px`),
    );
    observer.observe(bar);
    const onScroll = (e: Event) => {
      const top = pageScrollTop(e.target);
      if (top !== null) setAtTop(top < window.innerHeight * 0.4);
    };
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () => {
      observer.disconnect();
      document.removeEventListener("scroll", onScroll, { capture: true });
      root.style.removeProperty(HEIGHT_VAR);
    };
  }, [open]);

  if (state === "unknown") return null;

  const close = () => {
    safeSetItem(DISMISSED_KEY, "1");
    setState("closed");
  };

  return (
    <LocaleBar
      ref={barRef}
      open={open}
      showHint={open && atTop}
      options={OPTIONS}
      onSelect={(value) => {
        setLocale(value as Locale);
        close();
      }}
      onClose={close}
    />
  );
};

export default LocaleBarContainer;
