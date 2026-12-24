import useSWR, { useSWRConfig } from "swr";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { User as FirebaseUser } from "firebase/auth";
import { fetcherV2 } from "@/services/swr/fetchV2";
import {
  createSongNote,
  deleteSongNote,
  setSongNoteUpvote,
  songNotesUrl,
  updateSongNote,
} from "@/services/swr/songs/songNotes";
import type { SongNoteSpot } from "@/types/songs/songNotes";

export interface SongNote {
  id: number;
  body: string;
  /** 譜面の上の位置。譜面全体へのメモは null */
  measure: number | null;
  pos: number | null;
  authorTotalBpi: number | null;
  upvoteCount: number;
  upvoted: boolean;
  editable: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SongNoteSort = "latest" | "bpi";

export function useSongNotes(songId: number | null, fbUser: FirebaseUser | null) {
  const { t } = useTranslation();
  const [sort, setSort] = useState<SongNoteSort>("latest");

  const base = songNotesUrl(songId);
  const url = `${base}?sort=${sort}`;
  // キャッシュキーにはFirebase Userオブジェクト全体でなくuidのみを使う
  const swrKey: [string, string | null] | null = songId === null ? null : [url, fbUser?.uid ?? null];
  const { mutate: mutateAll } = useSWRConfig();
  // 並び順の違う一覧も、同じ譜面のものはまとめて取り直す
  const mutate = () => mutateAll((key) => Array.isArray(key) && typeof key[0] === "string" && key[0].startsWith(`${base}?`));

  const { data, isLoading, mutate: mutateOwn } = useSWR<SongNote[]>(
    swrKey,
    () => fetcherV2([url, fbUser]),
    { revalidateOnFocus: false },
  );

  async function createNote(body: string, spot?: SongNoteSpot): Promise<void> {
    await createSongNote(fbUser, songId, body, spot);
    await mutate();
  }

  async function updateNote(noteId: number, body: string): Promise<void> {
    await updateSongNote(fbUser, songId, noteId, body);
    await mutate();
  }

  async function deleteNote(noteId: number): Promise<void> {
    await deleteSongNote(fbUser, songId, noteId);
    await mutate();
  }

  async function toggleUpvote(
    noteId: number,
    currentlyUpvoted: boolean,
  ): Promise<void> {
    let upvoteCount: number;
    try {
      ({ upvoteCount } = await setSongNoteUpvote(
        fbUser,
        songId,
        noteId,
        !currentlyUpvoted,
      ));
    } catch {
      toast.error(t("songDetail.notes.upvoteFailed"));
      return;
    }
    const apply = (prev: SongNote[] | undefined) =>
      prev?.map((n) =>
        n.id === noteId ? { ...n, upvoted: !currentlyUpvoted, upvoteCount } : n,
      );
    // 表示中の並び順だけでなく、同じ譜面の別の並び順のキャッシュにも反映する
    await Promise.all([
      mutateOwn(apply, { revalidate: false }),
      mutateAll(
        (key) =>
          Array.isArray(key) &&
          typeof key[0] === "string" &&
          key[0].startsWith(`${base}?`) &&
          key[0] !== url,
        apply,
        { revalidate: false },
      ),
    ]);
  }

  return {
    notes: data ?? [],
    isLoading,
    sort,
    setSort,
    createNote,
    updateNote,
    deleteNote,
    toggleUpvote,
  };
}
