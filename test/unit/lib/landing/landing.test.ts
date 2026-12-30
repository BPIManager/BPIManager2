import { describe, expect, it } from "vitest";
import { AAA_RATIO, MAX_MINUS_RATIO } from "@/constants/iidx/rankBorders";
import { BpiCalculator } from "@/lib/bpi";
import { AA_MAX_SCORE, POINT_GAINS, RANK_SONGS } from "@/lib/landing/bpiDemo";
import { glide, keyframes, segment } from "@/lib/landing/motion";
import { loginPageTranslations } from "@/lib/i18n/locales/login";

describe("BPI の説明の数字", () => {
  // songDef の各 ANOTHER 譜面。RANK_SONGS と同じ並び
  const charts = [
    {
      notes: 1509,
      wrScore: 3018,
      kaidenAvg: 2830,
      coef: 0.961,
      mu: -4.9765,
      sigma: 0.7801,
      residualVar: 0.2093,
    },
    {
      notes: 1834,
      wrScore: 3660,
      kaidenAvg: 3157,
      coef: 1.039,
      mu: -6.0842,
      sigma: 0.6781,
      residualVar: 0.0631,
    },
    {
      notes: 1871,
      wrScore: 3714,
      kaidenAvg: 2649,
      coef: 0.953,
      mu: -6.9568,
      sigma: 0.4352,
      residualVar: 0.1649,
    },
    {
      notes: 1633,
      wrScore: 3122,
      kaidenAvg: 2212,
      coef: 0.92,
      mu: -6.9773,
      sigma: 0.2541,
      residualVar: 0.0263,
    },
  ];

  it("AAA と MAX- に届いたときの BPI が、アプリ本体の計算と一致する", () => {
    RANK_SONGS.forEach(({ aaa, maxMinus }, i) => {
      const bpiAt = (ratio: number) =>
        BpiCalculator.calc(
          Math.ceil(charts[i].notes * 2 * ratio),
          charts[i],
        )!.toFixed(1);
      expect(bpiAt(AAA_RATIO)).toBe(aaa.toFixed(1));
      expect(bpiAt(MAX_MINUS_RATIO)).toBe(maxMinus.toFixed(1));
    });
  });

  it("AA で 1 点伸ばしたときに上がる BPI が、アプリ本体の計算と一致する", () => {
    expect(AA_MAX_SCORE).toBe(charts[1].notes * 2);
    const bpi = (score: number) => BpiCalculator.calc(score, charts[1])!;
    for (const { score, gain } of POINT_GAINS)
      expect((bpi(score + 1) - bpi(score)).toFixed(2)).toBe(gain.toFixed(2));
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

  it("glide は一度も戻らず、1 を超えずに止まる", () => {
    const steps = Array.from({ length: 300 }, (_, i) => glide(i / 50 - 1, 4));
    expect(steps[0]).toBe(0);
    steps.forEach((v, i) => {
      expect(v).toBeLessThanOrEqual(1);
      if (i > 0) expect(v).toBeGreaterThanOrEqual(steps[i - 1]);
    });
    expect(steps.at(-1)).toBeCloseTo(1, 4);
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
