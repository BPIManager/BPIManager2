import useSWR from "swr";
import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { fetcherV2 } from "@/services/swr/fetchV2";
import { authFetch } from "@/utils/common/fetch";
import type { PlayOption, PlayOptionsResponse, PlaySideKey } from "@/types/songs/playOptions";

/** 1 譜面の、オプションごとの当たり確率・おすすめのオプション・高評価 */
export const useSongPlayOptions = (songId: number | null, fbUser: FirebaseUser | null) => {
  const url = songId !== null ? `${API_V2_PREFIX}/songs/${songId}/patterns/options` : null;
  // キャッシュキーにはFirebase Userオブジェクト全体でなくuidのみを使う
  const { data, isLoading, error, mutate } = useSWR<PlayOptionsResponse>(url ? [url, fbUser?.uid ?? null] : null, ([u]: [string]) => fetcherV2([u, fbUser]), {
    revalidateOnFocus: false,
  });

  /** 高評価を付ける（on）・取り消す */
  async function vote(side: PlaySideKey, option: PlayOption, on: boolean): Promise<void> {
    if (!fbUser || !url) return;
    const res = await authFetch(`${url}/vote`, on ? "POST" : "DELETE", fbUser, { side, option });
    if (!res.ok) throw new Error("Failed to vote option");
    await mutate();
  }

  return { options: data ?? null, isLoading, isError: error, vote };
};
