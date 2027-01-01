import type { NextApiRequest } from "next";
import { statsLatestScoresRepo } from "@/lib/db/aggregates/stats/latestScores";
import type { IIDXVersion } from "@/types/iidx/version";
import { statsSongTablesRepo } from "@/lib/db/aggregates/stats/songTables";
import { findIidxIdsByDjName } from "@/lib/arena/djNames";
import { userDiscoveryRepo } from "@/lib/db/aggregates/userProfiles/discovery";
import { logTotalBpiRepo } from "@/lib/db/domains/logs/totalBpi";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { calculateRadar, buildRadarSongMaster } from "@/lib/radar/calculator";
import { err, ok } from "@/middlewares/api/apiResult";
import { resolveVersion, toErrorMessage, authUidOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import {
  RADAR_FILTER_KEYS,
  type RadarFilterKey,
  type RadarFilterRange,
} from "@/types/users/list";

function parseFilters(
  query: NextApiRequest["query"],
): Partial<Record<RadarFilterKey, RadarFilterRange>> {
  const filters: Partial<Record<RadarFilterKey, RadarFilterRange>> = {};
  for (const key of RADAR_FILTER_KEYS) {
    const minRaw = query[`${key}Min`];
    const maxRaw = query[`${key}Max`];
    const min = minRaw !== undefined ? Number(minRaw) : undefined;
    const max = maxRaw !== undefined ? Number(maxRaw) : undefined;
    if ((min !== undefined && !Number.isNaN(min)) || (max !== undefined && !Number.isNaN(max))) {
      filters[key] = {
        ...(min !== undefined && !Number.isNaN(min) ? { min } : {}),
        ...(max !== undefined && !Number.isNaN(max) ? { max } : {}),
      };
    }
  }
  return filters;
}

export async function handleRivalSuggestions(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const viewerId = authUidOf(req);
  const base = { targetUserId: viewerId, viewerId };

  const { q, p, s, o, v, seed } = req.query;
  const currentPage = Math.max(1, Number(p || 1));
  const orderMode =
    (o as "distance" | "desc" | "newest" | "supporters") || "distance";
  const limit = orderMode === "supporters" ? 1000 : 20;
  const offset = orderMode === "supporters" ? 0 : (currentPage - 1) * limit;
  const sortKey = (s as string) || "totalBpi";

  try {
    const version = resolveVersion(v);
    const filters = parseFilters(req.query);
    const [viewerScores, fullMaster, validSongKeys, searchIidxIds] = await Promise.all([
      statsLatestScoresRepo.getLatestScoresWithMusicData(viewerId, version),
      songMasterRepo.getSongMasterWithDef(),
      statsSongTablesRepo.getFilteredSongKeys(version as IIDXVersion),
      typeof q === "string" ? findIidxIdsByDjName(q) : [],
    ]);
    const viewerRadar = calculateRadar(
      viewerScores,
      buildRadarSongMaster(fullMaster),
      validSongKeys,
    );

    let viewerBaseValue: number;
    if (sortKey === "totalBpi") {
      const record = await logTotalBpiRepo.getLatestTotalBpi(viewerId, version);
      viewerBaseValue = record ? record.totalBpi : -15;
    } else {
      const category = sortKey.toUpperCase() as keyof typeof viewerRadar;
      viewerBaseValue = viewerRadar[category]?.totalBpi ?? -15;
    }
    const parsedSeed = seed ? Number(seed) : undefined;
    const recommendedUsers = await userDiscoveryRepo.getRecommendedUsers({
      viewerId,
      viewerValue: viewerBaseValue,
      version,
      limit,
      offset,
      searchQuery: q as string,
      searchIidxIds,
      sort: sortKey,
      order: orderMode,
      filters,
      seed: parsedSeed,
    });

    return {
      result: ok({
        viewer: {
          userId: viewerId,
          version,
          totalBpi: viewerBaseValue,
          radar: viewerRadar,
        },
        users: recommendedUsers.map((user) => ({
          userId: user.userId,
          iidxId: user.iidxId,
          userName: user.userName,
          profileImage: user.profileImage,
          profileText: user.profileText,
          arenaClass: user.arenaClass ?? null,
          totalBpi: Number(user.totalBpi),
          updatedAt: user.createdAt,
          role: user.role
            ? {
                role: user.role,
                description: user.description ?? "",
                grantedAt: user.grantedAt,
              }
            : null,
          radar: {
            NOTES: Number(user.notes),
            CHORD: Number(user.chord),
            PEAK: Number(user.peak),
            CHARGE: Number(user.charge),
            SCRATCH: Number(user.scratch),
            SOFLAN: Number(user.soflan),
          },
        })),
      }),
      ...base,
    };
  } catch (error: unknown) {
    return { result: err(500, toErrorMessage(error)), ...base };
  }
}
