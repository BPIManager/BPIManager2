import type { QueryCreator } from "kysely";
import type { Database } from "@/types/db";

/**
 * viewer がフォローしていて、閲覧も許されているユーザーの userId のサブクエリ。
 * 公開だった頃のフォローには承認記録がないため、相手が非公開なら承認記録も要求する。
 */
export function visibleFollowingIds(
  db: QueryCreator<Database>,
  viewerId: string,
) {
  return db
    .selectFrom("follows as f")
    .innerJoin("users as u", "u.userId", "f.followingId")
    .select("f.followingId")
    .where("f.followerId", "=", viewerId)
    .where((eb) =>
      eb.or([
        eb("u.isPublic", "=", 1),
        eb.exists(
          eb
            .selectFrom("followApprovalNotifications as fan")
            .select("fan.id")
            .where("fan.recipientId", "=", viewerId)
            .whereRef("fan.actorId", "=", "f.followingId"),
        ),
      ]),
    );
}
