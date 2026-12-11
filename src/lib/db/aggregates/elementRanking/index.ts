import type { ElementId } from "@bpim/chart-detect";
import { db } from "@/lib/db";
import { whereViewableBy } from "@/lib/db/shared/visibility";

/** 要素ごとの総合 BPI（userElementCache）を、ユーザーの表示名や公開設定と合わせて読むリポジトリ */
class ElementRankingRepository {
  /** 集計済みの全ユーザー。非公開のユーザーも含むので、表示前にマスクする */
  async getAll(version: string, element: ElementId) {
    const rows = await db
      .selectFrom("userElementCache as c")
      .innerJoin("users as u", "u.userId", "c.userId")
      .select(["u.userId", "u.userName", "u.profileImage", "u.isPublic", "c.totalBpi"])
      .where("c.version", "=", version)
      .where("c.element", "=", element)
      .execute();
    return rows.map((r) => ({ ...r, totalBpi: Number(r.totalBpi) }));
  }

  /** フォローしていて、見てよいユーザー */
  async getViewableRivalIds(viewerId: string): Promise<Set<string>> {
    const rows = await db
      .selectFrom("users as u")
      .innerJoin("follows as f", "f.followingId", "u.userId")
      .select("u.userId")
      .where("f.followerId", "=", viewerId)
      .$call((qb) => whereViewableBy(qb, { userId: "u.userId", isPublic: "u.isPublic" }, viewerId))
      .execute();
    return new Set(rows.map((r) => r.userId));
  }
}

export const elementRankingRepo = new ElementRankingRepository();
