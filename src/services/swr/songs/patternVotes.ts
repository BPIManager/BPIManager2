import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { mutateV2 } from "@/services/swr/fetchV2";
import type { VoteType } from "@/types/db";
import type { PlayOption, PlaySideKey } from "@/types/songs/playOptions";

/** 並びへの投票。voteType が null なら取り消す */
export const voteSongPattern = (
  fbUser: FirebaseUser,
  songId: number,
  pattern: string,
  voteType: VoteType | null,
) =>
  mutateV2(
    `${API_V2_PREFIX}/songs/${songId}/patterns/${pattern}/vote`,
    voteType ? "POST" : "DELETE",
    fbUser,
    voteType ? { voteType } : undefined,
  );

/** オプションへの高評価を付ける（on）・取り消す */
export const votePlayOption = (
  fbUser: FirebaseUser,
  songId: number,
  side: PlaySideKey,
  option: PlayOption,
  on: boolean,
) =>
  mutateV2(
    `${API_V2_PREFIX}/songs/${songId}/patterns/options/vote`,
    on ? "POST" : "DELETE",
    fbUser,
    { side, option },
  );
