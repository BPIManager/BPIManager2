import { getStatsPrivacy } from "@/lib/db/domains/arenaPrivacy";

/** 閲覧者に見せてよいアリーナ情報 */
export interface ArenaVisibility {
  arenaClass: boolean;
  arenaRank: boolean;
  area: boolean;
}

/**
 * アリーナの公開設定から、閲覧者に見せてよい項目を決める。本人には常にすべて見せる。
 * @param viewerId 未ログインや、誰が見るか決まらない出力（OGP 画像など）では null
 */
export async function getArenaVisibility(
  targetUserId: string,
  viewerId: string | null,
): Promise<ArenaVisibility> {
  if (viewerId === targetUserId)
    return { arenaClass: true, arenaRank: true, area: true };
  const privacy = await getStatsPrivacy(targetUserId);
  return {
    arenaClass: !!privacy.showArenaClass,
    arenaRank: !!privacy.showArenaRank,
    area: !!privacy.showArea,
  };
}

/** 見せてよい範囲に伏せる。順位はクラス内の順位なので、クラスが非公開なら行ごと除く */
export function maskArenaRows<T extends { arenaRank: number | null }>(
  rows: T[],
  visibility: ArenaVisibility,
): T[] {
  if (!visibility.arenaClass) return [];
  if (visibility.arenaRank) return rows;
  return rows.map((r) => ({ ...r, arenaRank: null }));
}
