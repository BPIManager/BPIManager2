import type { ElementId } from "@bpim/chart-detect";
import type { User as FirebaseUser } from "firebase/auth";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { fetcherV2 } from "@/services/swr/fetchV2";
import type {
  ElementTendencyResponse,
  TendencySong,
} from "@/types/stats/elementTendency";

/** 複数の要素の曲と予想スコアを、要素・レベルごとの配列で取得する */
export const fetchElementSongs = (
  userId: string,
  fbUser: FirebaseUser | null,
  version: string,
  elements: ElementId[],
  levels: number[],
): Promise<TendencySong[][]> =>
  Promise.all(
    elements
      .flatMap((element) => levels.map((level) => ({ element, level })))
      .map(async ({ element, level }) => {
        const query = new URLSearchParams({
          version,
          element,
          level: String(level),
        });
        const res = await fetcherV2<ElementTendencyResponse>([
          `${API_V2_PREFIX}/users/${userId}/stats/elements?${query}`,
          fbUser,
        ]);
        return res.songs ?? [];
      }),
  );
