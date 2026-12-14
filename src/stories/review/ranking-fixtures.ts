import type { RankingEntry, SongRankingEntry } from "@/types/users/ranking";
import { translations } from "@/lib/i18n/translations";

export const songRankingLabels = {
  privateUser: translations["common.privateUser"].ja,
  you: translations["common.you"].ja,
  viewing: translations["songDetail.rivals.viewing"].ja,
  compareTarget: translations["songDetail.compareTarget"].ja,
};

export const globalEntries: RankingEntry[] = Array.from({ length: 240 }, (_, i) => ({
  rank: i + 1, userId: String(i), userName: i === 29 ? "DJ YOU" : `DJ ${String(i + 1).padStart(3, "0")}`,
  profileImage: null, iidxId: null, totalBpi: 96.24 - i / 4, isPublic: i % 19 === 4 ? 0 : 1,
  isSelf: i === 29, arenaClass: i < 20 ? "A1" : "A2",
}));

export const songEntries: SongRankingEntry[] = globalEntries.map(({ rank, userId, userName, profileImage, isSelf, isPublic }, i) => ({
  rank, userId, userName: isPublic ? userName : "-", profileImage, isSelf, exScore: 3536 - i * 4,
  bpi: 96.24 - i * 0.6,
}));
