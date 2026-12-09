import { v4 as uuidv4 } from "uuid";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { JAPAN_PREFECTURES } from "@/constants/iidx/rankingPrefectures";
import { userRankingRepo } from "@/lib/db/aggregates/userProfiles/ranking";
import { MemoryCache } from "@/lib/cache/memoryCache";
import { radarCacheRepo } from "@/lib/db/domains/radar";
import { canViewUserData } from "@/lib/db/shared/visibility";
import { resolveVersion, toErrorMessage } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import {
  RADAR_CATEGORIES,
  targetOf,
  type RadarCategory,
  type HandleOutcome,
} from "./_shared";
import type { AuthenticatedNextApiRequest } from "@/middlewares/api/withAuth";

type GlobalRankingRows = Awaited<ReturnType<typeof userRankingRepo.getGlobalRanking>>;

const RANKING_CACHE_TTL_MS = 60_000;
const rankingRowsCache = new MemoryCache<string, { cachedAt: number; rows: Promise<GlobalRankingRows> }>(64);

/**
 * 全体ランキングの行を、絞り込み条件ごとに1分間共有する。集計に表の全件読みが要り、結果は閲覧者によらないため。
 * 取得中の Promise ごと持つので、同時に来たリクエストも1回の問い合わせを待つ。失敗した結果は残さない。
 */
function getGlobalRankingRowsCached(
  version: string,
  category: string,
  area: string | undefined,
  arenaClass: string | undefined,
): Promise<GlobalRankingRows> {
  const key = [version, category, area ?? "", arenaClass ?? ""].join("|");
  const hit = rankingRowsCache.get(key);
  if (hit && Date.now() - hit.cachedAt < RANKING_CACHE_TTL_MS) return hit.rows;
  const rows = userRankingRepo.getGlobalRanking(version, category, area, arenaClass);
  const entry = { cachedAt: Date.now(), rows };
  rankingRowsCache.set(key, entry);
  rows.catch(() => {
    if (rankingRowsCache.get(key) === entry) rankingRowsCache.delete(key);
  });
  return rows;
}

export async function handleGlobalRanking(
  req: AuthenticatedNextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const viewerId = req.authUid;
  const targetUserId = targetOf(req);

  const version = resolveVersion(req.query.version);

  const rawCategory = String(req.query.category ?? "");
  const isRadarCategory = (RADAR_CATEGORIES as readonly string[]).includes(
    rawCategory,
  );
  // レーダーカテゴリは最新バージョンのみ（userRadarCache は最新バージョンのみ保持）
  const category =
    isRadarCategory && version === latestVersion ? rawCategory : "totalBpi";
  const effectiveRadarCategory = category !== "totalBpi";

  const rawArea = String(req.query.area ?? "");
  const filterArea = (JAPAN_PREFECTURES as readonly string[]).includes(rawArea)
    ? rawArea
    : undefined;

  const rawArenaClass = String(req.query.arenaClass ?? "");
  const filterArenaClass = (ARENA_RANK_ORDER as readonly string[]).includes(
    rawArenaClass,
  )
    ? rawArenaClass
    : undefined;

  // フィルタは totalBpi カテゴリのみ有効
  const effectiveFilterArea = category === "totalBpi" ? filterArea : undefined;
  const effectiveFilterArenaClass =
    category === "totalBpi" ? filterArenaClass : undefined;

  try {
    const [users, viewerRadarCache] = await Promise.all([
      getGlobalRankingRowsCached(
        version,
        category,
        effectiveFilterArea,
        effectiveFilterArenaClass,
      ),
      radarCacheRepo.getForUserAndVersion(viewerId, latestVersion),
    ]);

    const viewerRadar = {
      NOTES: { totalBpi: Number(viewerRadarCache?.notes ?? -15), songs: [] },
      CHORD: { totalBpi: Number(viewerRadarCache?.chord ?? -15), songs: [] },
      PEAK: { totalBpi: Number(viewerRadarCache?.peak ?? -15), songs: [] },
      CHARGE: { totalBpi: Number(viewerRadarCache?.charge ?? -15), songs: [] },
      SCRATCH: {
        totalBpi: Number(viewerRadarCache?.scratch ?? -15),
        songs: [],
      },
      SOFLAN: { totalBpi: Number(viewerRadarCache?.soflan ?? -15), songs: [] },
    };

    const rankings = users.map((u, i) => {
      const radarRow = u as typeof u &
        Partial<Record<RadarCategory, string | null>>;
      const rankValue = effectiveRadarCategory
        ? Number(radarRow[category as RadarCategory] ?? -15)
        : Number(u.totalBpi ?? -15);

      const filteredRow = u as typeof u & {
        showArea?: number;
        showArenaClass?: number;
      };
      const isAreaPublic = !effectiveFilterArea || filteredRow.showArea === 1;
      const isArenaClassPublic =
        !effectiveFilterArenaClass || filteredRow.showArenaClass !== 0;
      // 匿名の全体ランキングのため、閲覧者に関わらず isPublic のみで判定する（viewerId を渡さず自分自身のバイパスを無効化する）。
      const isIdentityVisible =
        canViewUserData({ targetUserId: u.userId, isPublic: u.isPublic }) &&
        isAreaPublic &&
        isArenaClassPublic;

      return {
        rank: i + 1,
        userId: isIdentityVisible ? u.userId : uuidv4(),
        userName: isIdentityVisible ? u.userName : "非公開ユーザー",
        profileImage: isIdentityVisible ? u.profileImage : null,
        isPublic: u.isPublic,
        iidxId: isIdentityVisible ? u.iidxId : null,
        totalBpi: rankValue,
        arenaClass: isIdentityVisible ? (u.arenaClass ?? null) : null,
        isSelf: u.userId === viewerId,
      };
    });

    const selfEntry = rankings.find((u) => u.isSelf);

    return {
      result: ok({
        rankings,
        totalCount: rankings.length,
        selfRank: selfEntry?.rank ?? 0,
        viewerRadar,
      }),
      targetUserId,
      viewerId,
    };
  } catch (error: unknown) {
    return { result: err(500, toErrorMessage(error)), targetUserId, viewerId };
  }
}

/** GET /users/[userId]/ranking/song/[songId] */
