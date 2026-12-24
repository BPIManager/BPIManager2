import { latestVersion } from "@/constants/iidx/iidxVersions";
import { notificationsRepo } from "@/lib/db/domains/notifications";
import { notificationsAggregateRepo } from "@/lib/db/aggregates/notifications";
import { ok } from "@/middlewares/api/apiResult";
import { invalidQuery } from "@/middlewares/api/validationError";
import { notificationsQuerySchema } from "@/schemas/notifications/query";
import type { HandlerResult } from "@/types/api";

/** `/notifications`（一覧取得・全既読化）のハンドラー。`HandlerResult` を返し、v1/v2 のルートアダプタから共有する。 */
type NotificationRows = Awaited<
  ReturnType<typeof notificationsAggregateRepo.getNotifications>
>;

/**
 * 通知のビジネスロジックを「`res` へ書き込む」形から切り離し、正規化した
 * `HandlerResult` を返す形にまとめたもの。v1/v2 のルートアダプタから共有する。
 */

/** 通知一覧をページネーション付きで取得する */
export async function getNotifications(
  userId: string,
  rawQuery: unknown,
): Promise<HandlerResult<NotificationRows>> {
  const parsed = notificationsQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    return invalidQuery(parsed.error, notificationsQuerySchema);
  }

  const { type, page, limit } = parsed.data;
  const items = await notificationsAggregateRepo.getNotifications({
    userId,
    type,
    limit,
    latestVersion,
    offset: page * limit,
  });

  return ok(items);
}

/** 全通知を既読にする（最終既読日時を更新する） */
export async function markNotificationsRead(
  userId: string,
): Promise<HandlerResult<{ success: true }>> {
  await notificationsRepo.updateLastRead(userId);
  return ok({ success: true });
}
