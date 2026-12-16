import type {
  ProfileLinkKind,
  ProfileSectionKey,
  TrophyCategory,
} from "@/types/users/profileSettings";

/** 概要ページのセクションの既定の並び。新しく足したセクションは保存済みの並びの末尾に出る */
export const PROFILE_SECTION_KEYS = [
  "trophies",
  "gallery",
  "activity",
  "distribution",
  "versionBpm",
  "bpiHistory",
  "bpiBox",
  "tower",
  "radar",
  "arenaHistory",
] as const satisfies readonly ProfileSectionKey[];

/** 画面に出さないセクション。データと設定は残す */
export const HIDDEN_PROFILE_SECTIONS: readonly ProfileSectionKey[] = [
  "trophies",
];

export const PROFILE_LINK_KINDS = [
  "x",
  "youtube",
  "note",
] as const satisfies readonly ProfileLinkKind[];

/** 各サービスの ID の形と、ID から URL を作る規則 */
export const PROFILE_LINK_RULES: Record<
  ProfileLinkKind,
  { pattern: RegExp; url: (id: string) => string; prefix: string }
> = {
  x: {
    pattern: /^[A-Za-z0-9_]{1,15}$/,
    url: (id) => `https://x.com/${id}`,
    prefix: "@",
  },
  youtube: {
    pattern: /^[A-Za-z0-9._-]{3,30}$/,
    url: (id) => `https://www.youtube.com/@${id}`,
    prefix: "@",
  },
  note: {
    pattern: /^[A-Za-z0-9_]{3,16}$/,
    url: (id) => `https://note.com/${id}`,
    prefix: "",
  },
};

export const TROPHY_CATEGORIES = [
  "total",
  "NOTES",
  "CHORD",
  "PEAK",
  "CHARGE",
  "SCRATCH",
  "SOFLAN",
] as const satisfies readonly TrophyCategory[];

/** トロフィーは BPI 10 ごとに 1 段。100 は世界記録相当なので上限 */
export const TROPHY_STEP = 10;
export const TROPHY_MAX = 100;
