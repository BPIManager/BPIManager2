import { db } from "@/lib/db";
import { Database } from "@/types/db";
import { Transaction } from "kysely";

/**
 * フォロー関係（`follows` テーブル）の参照・更新を担当するリポジトリクラス。
 */
class FollowRepository {
  /**
   * 指定ユーザーが別のユーザーをフォローしているか確認する。
   *
   * @param followerId - フォローする側のユーザー ID
   * @param followingId - フォローされる側のユーザー ID
   * @returns フォロー済みであれば `true`
   */
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const result = await db
      .selectFrom("follows")
      .select("id")
      .where("followerId", "=", followerId)
      .where("followingId", "=", followingId)
      .executeTakeFirst();

    return !!result;
  }

  /**
   * フォロー関係を作成する（呼び出し元のトランザクションに参加する）。既に存在する場合はそのまま成功する。
   *
   * @param trx - 呼び出し元が管理するトランザクション
   * @param followerId - フォローする側のユーザー ID
   * @param followingId - フォローされる側のユーザー ID
   */
  async create(
    trx: Transaction<Database>,
    followerId: string,
    followingId: string,
  ) {
    await trx
      .insertInto("follows")
      .values({ followerId, followingId })
      .onDuplicateKeyUpdate({ followerId })
      .execute();
  }

  /**
   * フォロー関係を一方向に削除する（トグルではない）。強制フォロー解除のように操作者と followerId が異なる場合に使う。
   *
   * @param followerId - フォローしている側のユーザー ID
   * @param followingId - フォローされている側のユーザー ID
   * @returns 削除対象が存在した場合は true
   */
  async remove(followerId: string, followingId: string): Promise<boolean> {
    const result = await db
      .deleteFrom("follows")
      .where("followerId", "=", followerId)
      .where("followingId", "=", followingId)
      .executeTakeFirst();

    return Number(result.numDeletedRows) > 0;
  }

  /**
   * フォロー関係を確実に削除する（トランザクション参加版）。followListMembers の連動削除を同一トランザクションで行う orchestrators/unfollow から呼ばれる。
   *
   * @param trx - 呼び出し元が管理するトランザクション
   * @param followerId - フォローしている側のユーザー ID
   * @param followingId - フォローされている側のユーザー ID
   * @returns 削除対象が存在した場合は true
   */
  async removeInTransaction(
    trx: Transaction<Database>,
    followerId: string,
    followingId: string,
  ): Promise<boolean> {
    const result = await trx
      .deleteFrom("follows")
      .where("followerId", "=", followerId)
      .where("followingId", "=", followingId)
      .executeTakeFirst();

    return Number(result.numDeletedRows) > 0;
  }

  /**
   * フォロー関係を冪等に作成する。同時に複数回呼ばれても解除に反転しない。
   *
   * @param followerId - フォローする側のユーザー ID
   * @param followingId - フォローされる側のユーザー ID
   * @returns 常に `true`（フォロー中）
   */
  async follow(followerId: string, followingId: string): Promise<boolean> {
    await db
      .insertInto("follows")
      .values({ followerId, followingId })
      .onDuplicateKeyUpdate({ followerId })
      .execute();
    return true;
  }

  /**
   * 指定ユーザーのフォロワー数を取得するスカラーサブクエリを組み立てる。
   *
   * @param userId - ユーザー ID
   */
  followerCountSubquery(userId: string) {
    return db
      .selectFrom("follows")
      .select((eb) => eb.fn.count<number>("id").as("count"))
      .where("followingId", "=", userId);
  }

  /**
   * 指定ユーザーのフォロー中数を取得するスカラーサブクエリを組み立てる。
   *
   * @param userId - ユーザー ID
   */
  followingCountSubquery(userId: string) {
    return db
      .selectFrom("follows")
      .select((eb) => eb.fn.count<number>("id").as("count"))
      .where("followerId", "=", userId);
  }

  /**
   * `followerId` が `followingId` をフォローしているかを表すスカラーサブクエリを組み立てる。
   *
   * @param followerId - フォローする側のユーザー ID
   * @param followingId - フォローされる側のユーザー ID
   */
  isFollowingSubquery(followerId: string, followingId: string) {
    return db
      .selectFrom("follows")
      .select((eb) => eb.fn.count<number>("id").as("count"))
      .where("followerId", "=", followerId)
      .where("followingId", "=", followingId);
  }

  /**
   * 指定ユーザーのフォロワー数とフォロー中数を取得する。
   *
   * @param userId - ユーザー ID
   * @returns `{ followersCount, followingCount }`
   */
  async getFollowCounts(userId: string) {
    const [followers, following] = await Promise.all([
      db
        .selectFrom("follows")
        .select((eb) => eb.fn.count<number>("id").as("count"))
        .where("followingId", "=", userId)
        .executeTakeFirst(),
      db
        .selectFrom("follows")
        .select((eb) => eb.fn.count<number>("id").as("count"))
        .where("followerId", "=", userId)
        .executeTakeFirst(),
    ]);

    return {
      followersCount: Number(followers?.count ?? 0),
      followingCount: Number(following?.count ?? 0),
    };
  }

  /**
   * バックアップ用に、ユーザーが関わる全フォロー関係（フォロー・被フォロー双方）を取得する。
   *
   * @param userId - ユーザー ID
   */
  async getAllForUser(userId: string) {
    return await db
      .selectFrom("follows")
      .selectAll()
      .where((eb) =>
        eb.or([eb("followerId", "=", userId), eb("followingId", "=", userId)]),
      )
      .execute();
  }

  /**
   * ユーザーが関わる全フォロー関係（フォロー・被フォロー双方）を削除する。
   *
   * @param trx - 呼び出し元が管理するトランザクション
   * @param userId - ユーザー ID
   */
  async deleteByUser(trx: Transaction<Database>, userId: string) {
    await trx
      .deleteFrom("follows")
      .where((eb) =>
        eb.or([eb("followerId", "=", userId), eb("followingId", "=", userId)]),
      )
      .execute();
  }
}

export const followsRepo = new FollowRepository();
