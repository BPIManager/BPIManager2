import { describe, expect, it } from "vitest";
import { BpiCalculator } from "@/lib/bpi";
import { DEMO_SONGS, rankAt, scoreAt } from "@/lib/landing/bpiDemo";
import { keyframes, segment } from "@/lib/landing/motion";
import { loginPageTranslations } from "@/lib/i18n/locales/login";

describe("BPI の説明の数字", () => {
  it("推定順位が、アプリ本体の計算と一致する", () => {
    for (const bpi of [0, 12.5, 36.47, 50, 99, 100])
      expect(rankAt(bpi)).toBe(BpiCalculator.estimateRankFromBpi(bpi));
  });

  it("本文に書いた BPI 50 の点数・順位と一致する", () => {
    const text = loginPageTranslations["login.bpi.step2.desc"].ja;
    for (const { scores } of DEMO_SONGS)
      expect(text).toContain(`${scoreAt(scores, 50)}点`);
    expect(text).toContain(`${rankAt(50)}位`);
  });

  it("本文に書いた、BPI を 10 上げる点数と一致する", () => {
    const text = loginPageTranslations["login.bpi.step3.desc"].ja;
    const aa = DEMO_SONGS[1].scores;
    expect(text).toContain(`${aa[1] - aa[0]}点`);
    expect(text).toContain(`${aa[10] - aa[9]}点`);
  });
});

describe("動きの補間", () => {
  it("範囲の外では端の値のまま、途中はなめらかにつなぐ", () => {
    const frames = [
      [1, 10],
      [2, 20],
      [3, 0],
    ] as const;
    expect(keyframes(0, frames)).toBe(10);
    expect(keyframes(1.5, frames)).toBe(15);
    expect(keyframes(2, frames)).toBe(20);
    expect(keyframes(9, frames)).toBe(0);
    expect(segment(0, 1, 2)).toBe(0);
    expect(segment(3, 1, 2)).toBe(1);
  });
});

describe("訳文", () => {
  const entries = Object.entries(loginPageTranslations);
  const marks = (text: string, pattern: RegExp) =>
    [...text.matchAll(pattern)].map((m) => m[1]).sort();

  it.each(entries)("%s は差し込みとリンク先が全言語で揃う", (_key, text) => {
    for (const pattern of [/\{(\w+)\}/g, /\]\((\w+)\)/g]) {
      const ja = marks(text.ja, pattern);
      for (const other of [text.en, text["zh-TW"], text.ko])
        expect(marks(other, pattern)).toEqual(ja);
    }
  });
});
