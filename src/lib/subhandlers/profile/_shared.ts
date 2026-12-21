import { socialWinLossRepo } from "@/lib/db/aggregates/rivalScores/winLoss";
import { userProfileRepo } from "@/lib/db/aggregates/userProfiles/profile";
import type { AreaRankInfo } from "@/lib/arena/prefectureRankings";

export type ProfileSummary = NonNullable<
  Awaited<ReturnType<typeof userProfileRepo.getUserProfileSummary>>
>;
type ProfileSummaryWithoutPrivacy = Omit<ProfileSummary, "statsPrivacy">;
export type ProfileWithAreaRank = ProfileSummaryWithoutPrivacy & {
  areaRank: AreaRankInfo | null;
};

export interface ProfileResponse {
  profile: ProfileWithAreaRank | null;
  compare?: {
    winLoss: Awaited<
      ReturnType<typeof socialWinLossRepo.getWinLossStats>
    > | null;
    radar: Record<string, number> | null;
  };
  statsPrivacy?: ProfileSummary["statsPrivacy"];
}
