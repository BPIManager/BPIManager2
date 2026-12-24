import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { mutateV2 } from "@/services/swr/fetchV2";
import type { SongNoteSpot } from "@/types/songs/songNotes";

type FbUser = FirebaseUser | null;

export const songNotesUrl = (songId: number | null) =>
  `${API_V2_PREFIX}/songs/${songId}/notes`;

export const createSongNote = (
  fbUser: FbUser,
  songId: number | null,
  body: string,
  spot?: SongNoteSpot,
) => mutateV2(songNotesUrl(songId), "POST", fbUser, { body, ...spot });

export const updateSongNote = (
  fbUser: FbUser,
  songId: number | null,
  noteId: number,
  body: string,
) => mutateV2(`${songNotesUrl(songId)}/${noteId}`, "PATCH", fbUser, { body });

export const deleteSongNote = (
  fbUser: FbUser,
  songId: number | null,
  noteId: number,
) => mutateV2(`${songNotesUrl(songId)}/${noteId}`, "DELETE", fbUser);

/** 高評価を付ける（on）・取り消す */
export const setSongNoteUpvote = (
  fbUser: FbUser,
  songId: number | null,
  noteId: number,
  on: boolean,
) =>
  mutateV2<{ upvoteCount: number }>(
    `${songNotesUrl(songId)}/${noteId}/upvote`,
    on ? "POST" : "DELETE",
    fbUser,
  );
