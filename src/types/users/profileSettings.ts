import type { HeaderBackground } from "./headerBackground";

export type ProfileLinkKind = "x" | "youtube" | "note";

/** 外部リンク。value は URL ではなく各サービスの ID（URL は表示側で組み立てる） */
export interface ProfileLink {
  kind: ProfileLinkKind;
  value: string;
}

export type ProfileSectionKey =
  | "trophies"
  | "gallery"
  | "activity"
  | "distribution"
  | "versionBpm"
  | "bpiHistory"
  | "bpiBox"
  | "tower"
  | "radar"
  | "arenaHistory";

export interface ProfileSection {
  key: ProfileSectionKey;
  visible: boolean;
}

/** トロフィーの部門。総合 BPI とレーダーの 6 カテゴリ */
export type TrophyCategory =
  "total" | "NOTES" | "CHORD" | "PEAK" | "CHARGE" | "SCRATCH" | "SOFLAN";

export interface Trophy {
  category: TrophyCategory;
  /** 到達した段（10 刻み）。10 に届いていなければ null */
  tier: number | null;
  /** これまでの最高値と、それを出したバージョン */
  best: number | null;
  version: string | null;
  /** 今の段に初めて届いた日時（ISO）。分からなければ null */
  reachedAt: string | null;
}

/** プロフィールの見た目・並びの設定（userProfileSettings） */
export interface ProfileSettings {
  headerBackground: HeaderBackground | null;
  links: ProfileLink[];
  sections: ProfileSection[];
  titleKey: TrophyCategory | null;
}
