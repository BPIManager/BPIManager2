import { db } from "@/lib/db";
import type { Transaction } from "kysely";
import type { Database } from "@/types/db";
import type { ProfileSettings } from "@/types/users/profileSettings";
import { toHeaderBackground } from "@/utils/profile/headerBackground";
import {
  isTrophyCategory,
  normalizeProfileSections,
  parseProfileLinks,
  parseProfileSections,
} from "@/utils/profile/settings";

/**
 * userProfileSettings（プロフィールの見た目・並び）の参照・更新
 */
class ProfileSettingsRepository {
  /** 未設定のユーザーは既定（背景なし・リンクなし・既定の並び）を返す */
  async get(userId: string): Promise<ProfileSettings> {
    const row = await db
      .selectFrom("userProfileSettings")
      .select([
        "headerBgType",
        "headerBgValue",
        "links",
        "sections",
        "titleKey",
      ])
      .where("userId", "=", userId)
      .executeTakeFirst();
    return {
      headerBackground: toHeaderBackground(
        row?.headerBgType,
        row?.headerBgValue,
      ),
      links: parseProfileLinks(row?.links ?? null),
      sections: parseProfileSections(row?.sections ?? null),
      titleKey: isTrophyCategory(row?.titleKey) ? row.titleKey : null,
    };
  }

  /**
   * 渡した項目だけを更新する。行が無ければ作る
   *
   * @param trx - 呼び出し元が管理するトランザクション
   */
  async upsert(
    trx: Transaction<Database>,
    userId: string,
    patch: Partial<ProfileSettings>,
  ) {
    const values: Partial<
      Record<
        "headerBgType" | "headerBgValue" | "links" | "sections" | "titleKey",
        string | null
      >
    > = {};
    if (patch.headerBackground !== undefined) {
      values.headerBgType = patch.headerBackground?.type ?? null;
      values.headerBgValue = patch.headerBackground?.value ?? null;
    }
    if (patch.links !== undefined) values.links = JSON.stringify(patch.links);
    if (patch.sections !== undefined) {
      values.sections = JSON.stringify(
        normalizeProfileSections(patch.sections),
      );
    }
    if (patch.titleKey !== undefined) values.titleKey = patch.titleKey;
    if (Object.keys(values).length === 0) return;

    await trx
      .insertInto("userProfileSettings")
      .values({ userId, ...values })
      .onDuplicateKeyUpdate(values)
      .execute();
  }
}

export const profileSettingsRepo = new ProfileSettingsRepository();
