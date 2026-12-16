import { z } from "zod";
import {
  PROFILE_LINK_KINDS,
  PROFILE_LINK_RULES,
  PROFILE_SECTION_KEYS,
  TROPHY_CATEGORIES,
  TROPHY_MAX,
  TROPHY_STEP,
} from "@/constants/profile/settings";
import type {
  ProfileLink,
  ProfileSection,
  Trophy,
  TrophyCategory,
} from "@/types/users/profileSettings";

export const profileLinkSchema = z
  .object({ kind: z.enum(PROFILE_LINK_KINDS), value: z.string() })
  .refine((l) => PROFILE_LINK_RULES[l.kind].pattern.test(l.value), {
    message: "リンクの ID の形が正しくありません",
  });

/** リンクは各サービスにつき 1 件まで */
export const profileLinksSchema = z
  .array(profileLinkSchema)
  .refine((ls) => new Set(ls.map((l) => l.kind)).size === ls.length, {
    message: "同じサービスのリンクは 1 件までです",
  });

export const profileSectionsSchema = z
  .array(z.object({ key: z.enum(PROFILE_SECTION_KEYS), visible: z.boolean() }))
  .max(PROFILE_SECTION_KEYS.length);

/** ID がサービスの ID の形に合うか */
export const isValidProfileLink = (l: ProfileLink) =>
  PROFILE_LINK_RULES[l.kind].pattern.test(l.value);

const parseJson = (raw: string | null): unknown => {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/** 保存された JSON を読む。形の合わないリンクと、同じサービスの 2 件目以降は捨てる */
export const parseProfileLinks = (raw: string | null): ProfileLink[] => {
  const arr = parseJson(raw);
  if (!Array.isArray(arr)) return [];
  return arr
    .map((l) => profileLinkSchema.safeParse(l))
    .filter((r) => r.success)
    .map((r) => r.data)
    .filter((l, i, ls) => ls.findIndex((m) => m.kind === l.kind) === i);
};

/**
 * 保存された並びに、知らないキーを除き、まだ無いセクションを既定の順で末尾に足す
 */
export const normalizeProfileSections = (
  saved: readonly ProfileSection[] | null,
): ProfileSection[] => {
  const seen = new Set<string>();
  const kept = (saved ?? []).filter(
    (s) =>
      (PROFILE_SECTION_KEYS as readonly string[]).includes(s.key) &&
      !seen.has(s.key) &&
      seen.add(s.key),
  );
  const missing = PROFILE_SECTION_KEYS.filter((k) => !seen.has(k)).map(
    (key) => ({ key, visible: true }),
  );
  return [...kept, ...missing];
};

export const parseProfileSections = (raw: string | null): ProfileSection[] => {
  const parsed = profileSectionsSchema.safeParse(parseJson(raw));
  return normalizeProfileSections(parsed.success ? parsed.data : null);
};

export const isTrophyCategory = (v: unknown): v is TrophyCategory =>
  (TROPHY_CATEGORIES as readonly unknown[]).includes(v);

/** BPI の最高値から到達した段（10 刻み）を求める。10 未満は null */
export const trophyTier = (best: number | null): number | null => {
  if (best === null || best < TROPHY_STEP) return null;
  return Math.min(TROPHY_MAX, Math.floor(best / TROPHY_STEP) * TROPHY_STEP);
};

/**
 * バージョンごとの最高値から、部門ごとのトロフィーを作る
 *
 * @param rows - バージョンごとの、総合 BPI とレーダー各カテゴリの最高値
 */
export const buildTrophies = (
  rows: { version: string; values: Record<TrophyCategory, number | null> }[],
): Trophy[] =>
  TROPHY_CATEGORIES.map((category) => {
    let best: number | null = null;
    let version: string | null = null;
    for (const row of rows) {
      const v = row.values[category];
      if (v !== null && (best === null || v > best)) {
        best = v;
        version = row.version;
      }
    }
    return { category, tier: trophyTier(best), best, version, reachedAt: null };
  });

/**
 * 届いた段に、初めて届いた日時を添える
 *
 * @param reachedAt - 部門ごとの、段に初めて届いた日時
 */
export const withReachedAt = (
  trophies: Trophy[],
  reachedAt: Partial<Record<TrophyCategory, Date | null>>,
): Trophy[] =>
  trophies.map((tr) => ({
    ...tr,
    reachedAt: reachedAt[tr.category]?.toISOString() ?? null,
  }));

/** 届いた段がある部門だけの、段の値 */
export const trophyThresholds = (trophies: Trophy[]) =>
  Object.fromEntries(
    trophies.flatMap((tr) =>
      tr.tier === null ? [] : [[tr.category, tr.tier]],
    ),
  ) as Partial<Record<TrophyCategory, number>>;

/** トロフィーの部門の名前。レーダーのカテゴリは英語名のまま出す */
export const trophyLabel = (category: TrophyCategory, totalLabel: string) =>
  category === "total" ? totalLabel : category;
