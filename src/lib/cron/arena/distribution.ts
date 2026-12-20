import fs from "fs/promises";
import path from "path";
import { usersRepo } from "@/lib/db/domains/users";
import { todayJst } from "@/lib/dayjs";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { upsertOfficialArenaStats } from "@/lib/db/domains/arenaHistory";
import type { IIDXVersion } from "@/types/iidx/version";
import { GRADE_IDS, getUrls, acquireSessionCookie, fetchGrade, normalizeId } from "@/lib/cron/arena/eagate";
import { getOutputFile, getMetricsDir, roundTo15Min } from "@/lib/cron/arena/snapshot";
import { writeActivePlayers } from "@/lib/cron/arena/active";

/** 取得件数が空、または前回の半分未満のときは、メンテ中などの不完全な取得として書き込みを見送る。 */
export function isIncompleteArenaFetch(
  fetched: number,
  previousTotal: number | null,
): boolean {
  if (fetched === 0) return true;
  return previousTotal !== null && previousTotal > 0 && fetched < previousTotal * 0.5;
}

async function readPreviousTotalPlayers(file: string): Promise<number | null> {
  try {
    const parsed = JSON.parse(await fs.readFile(file, "utf-8"));
    return typeof parsed.totalPlayers === "number" ? parsed.totalPlayers : null;
  } catch {
    return null;
  }
}

export async function fetchOfficialArenaDistribution(
  version: IIDXVersion = latestVersion,
) {
  console.log(`[OfficialArena] version=${version} Acquiring session cookie...`);
  const { sessionUrl, rankingUrl } = getUrls(version);
  const outputFile = getOutputFile(version);
  const metricsDir = getMetricsDir(version);

  const cookie = await acquireSessionCookie(sessionUrl);
  if (!cookie) {
    console.warn("[OfficialArena] Failed to acquire session cookie, skipping.");
    return;
  }
  console.log(
    `[OfficialArena] Session acquired (${cookie.split(";").length} cookies). Fetching all grade_ids...`,
  );

  const results = await Promise.all(
    GRADE_IDS.map((id) => fetchGrade(id, cookie, rankingUrl, sessionUrl)),
  );

  const playerClassMap = new Map<string, string>();
  for (const list of results) {
    for (const p of list) {
      playerClassMap.set(normalizeId(p.id), p.arena_class.toUpperCase());
    }
  }

  const previousTotal = await readPreviousTotalPlayers(outputFile);
  if (isIncompleteArenaFetch(playerClassMap.size, previousTotal)) {
    console.warn(
      `[OfficialArena] version=${version} Fetched ${playerClassMap.size} players (previous ${previousTotal ?? "none"}), skipping write.`,
    );
    return;
  }

  const users = await usersRepo.getUsersWithIidxId();

  const fetchedAt = roundTo15Min(new Date());
  const rawByNormalizedId = new Map<string, (typeof results)[0][0]>();
  for (const list of results) {
    for (const p of list) {
      rawByNormalizedId.set(normalizeId(p.id), p);
    }
  }

  const countMap = new Map<string, number>();
  const statsRecords: Parameters<typeof upsertOfficialArenaStats>[0] = [];

  for (const user of users) {
    if (!user.iidxId) continue;
    const nid = normalizeId(user.iidxId);
    const arenaClass = playerClassMap.get(nid);
    if (arenaClass) {
      countMap.set(arenaClass, (countMap.get(arenaClass) ?? 0) + 1);
    }
    const raw = rawByNormalizedId.get(nid);
    if (raw) {
      statsRecords.push({
        userId: user.userId,
        version,
        area: raw.area ?? null,
        arenaClass: raw.arena_class.toUpperCase(),
        gradeSp: raw.grade_sp || null,
        gradeDp: raw.grade_dp || null,
        arenaRank: typeof raw.rank === "number" ? raw.rank : null,
        wins: (() => {
          const n = parseInt(raw.win ?? "");
          return isNaN(n) ? null : n;
        })(),
        a1continue: raw.a1continue || null,
        fetchedAt,
      });
    }
  }

  const { inserted, skipped } = await upsertOfficialArenaStats(statsRecords);
  console.log(
    `[OfficialArena] DB upsert: inserted=${inserted}, skipped=${skipped}`,
  );

  // eAMU全プレイヤーのランク分布（カバー率の分母）
  const allPlayersCountMap = new Map<string, number>();
  for (const arenaClass of playerClassMap.values()) {
    allPlayersCountMap.set(
      arenaClass,
      (allPlayersCountMap.get(arenaClass) ?? 0) + 1,
    );
  }
  const distribution = ARENA_RANK_ORDER.map((rank) => ({
    rank,
    count: allPlayersCountMap.get(rank) ?? 0,
  }));

  // BPIM2ユーザーの照合数（カバー率の分子合計）
  const totalMatched = [...countMap.values()].reduce((s, c) => s + c, 0);

  const now = new Date();
  // 日次ファイルの日付はJST基準にする（UTC日付だとJST 9時を境に別ファイルへ切り替わる）
  const dateStr = todayJst();
  const metricsFile = path.join(metricsDir, `${dateStr}.json`);

  await fs.mkdir(metricsDir, { recursive: true });
  await fs.writeFile(
    metricsFile,
    JSON.stringify(
      {
        fetchedAt: now.toISOString(),
        grades: GRADE_IDS.map((id, i) => ({
          grade_id: id,
          players: results[i],
        })),
      },
      null,
      2,
    ),
  );

  await fs.mkdir(path.dirname(outputFile), { recursive: true });
  await fs.writeFile(
    outputFile,
    JSON.stringify({
      distribution,
      totalMatched,
      totalPlayers: playerClassMap.size,
      generatedAt: now.toISOString(),
    }),
  );

  // 直近のアクティブプレイヤー数（開催中のみ）
  await writeActivePlayers(version, playerClassMap, cookie, now);

  console.log(
    `[OfficialArena] Done. version=${version} Matched ${totalMatched}/${users.length} users (${playerClassMap.size} in rankings).`,
  );
}
