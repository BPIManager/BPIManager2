import type { ElementId } from "@bpim/chart-detect";
import { elementRankingRepo } from "@/lib/db/aggregates/elementRanking";
import { usersRepo } from "@/lib/db/domains/users";
import { maskPrivateIdentity } from "@/lib/db/shared/privacyMask";
import type { IIDXVersion } from "@/types/iidx/version";
import type { ElementRankingEntry, ElementRankingResponse } from "@/types/stats/elementTendency";
import { getElementBpi } from "./index";

type Row = Awaited<ReturnType<typeof elementRankingRepo.getAll>>[number];

/** 総合 BPI の高い順に並べる。同じ値なら同じ順位 */
function rank(rows: readonly Row[], targetId: string, viewerId: string | null): (ElementRankingEntry & { isPublic: number })[] {
  const sorted = [...rows].sort((a, b) => b.totalBpi - a.totalBpi);
  let place = 0;
  return sorted.map((r, i) => {
    if (i === 0 || r.totalBpi < sorted[i - 1].totalBpi) place = i + 1;
    return { ...r, rank: place, isSelf: r.userId === viewerId, isTarget: r.userId === targetId };
  });
}

const toEntry = ({ rank, userId, userName, profileImage, totalBpi, isSelf, isTarget }: ElementRankingEntry): ElementRankingEntry => ({ rank, userId, userName, profileImage, totalBpi, isSelf, isTarget });

/**
 * 要素ごとの総合 BPI のランキング。表示している相手の値は、毎時の集計を待たずに最新のスコアから出す。
 * @param targetId 傾向を表示している相手（閲覧者が見てよいことは確認済み）
 */
export async function getElementRanking(targetId: string, viewerId: string | null, version: IIDXVersion, element: ElementId): Promise<ElementRankingResponse> {
  const [cached, target, bpi, rivalIds] = await Promise.all([
    elementRankingRepo.getAll(version, element),
    usersRepo.getDisplayInfo(targetId),
    getElementBpi(targetId, version, element),
    viewerId ? elementRankingRepo.getViewableRivalIds(viewerId) : null,
  ]);
  const others = cached.filter((r) => r.userId !== targetId);
  // 集計のないバージョンでは、相手だけの一覧にしない
  const rows = target && bpi !== null && others.length > 0 ? [...others, { ...target, totalBpi: Math.round(bpi * 100) / 100 }] : others;

  const global = rank(rows, targetId, viewerId).map(({ isPublic, ...r }, i) => {
    const visible = r.isSelf || r.isTarget;
    return toEntry(visible ? r : { ...r, ...maskPrivateIdentity({ ...r, isPublic, anonId: `anon-${i}` }) });
  });
  const rivals = rivalIds && rank(rows.filter((r) => rivalIds.has(r.userId) || r.userId === viewerId || r.userId === targetId), targetId, viewerId).map(toEntry);
  return { rivals, global };
}
