import { db } from "@/lib/db";
import type { ProfileSettings } from "@/types/users/profileSettings";
import { profileSettingsRepo } from "@/lib/db/domains/profileSettings";
import { usersRepo } from "@/lib/db/domains/users";

/**
 * ユーザープロフィールを作成・更新する。users・userProfileSettings の書き込みを1トランザクションで束ねる。
 * userStatusLogs には書かない（総合BPI・アリーナランクの記録はスコア取り込みのバッチが持つため。ここで足すと -15 の行がランキングに出る）。
 *
 * @param params.userId - ユーザー ID
 * @param params.userName - ユーザー名（他ユーザーと重複不可）
 * @param params.iidxId - IIDX プレイヤー ID
 * @param params.profileText - プロフィールテキスト
 * @param params.profileImage - プロフィール画像 URL
 * @param params.isPublic - 公開設定（1: 公開、0: 非公開）
 * @returns { success: true }
 * @throws ユーザー名が重複する場合は status: 409 を持つエラー
 */
export async function upsertUserProfile(params: {
  userId: string;
  userName: string;
  iidxId: string | null;
  profileText: string | null;
  profileImage: string | null;
  isPublic: number;
  /** オプション統計への参加（1: 提供する、0: 提供しない）。省略時は今の値を残す */
  optionStats?: number;
  /** 見た目・並びの設定。省略した項目は今の値を残す */
  settings?: Partial<ProfileSettings>;
}) {
  const { userId, settings, ...profileFields } = params;

  return await db.transaction().execute(async (trx) => {
    await usersRepo.upsertUserProfile(trx, { userId, ...profileFields });
    if (settings) await profileSettingsRepo.upsert(trx, userId, settings);

    return { success: true };
  });
}
