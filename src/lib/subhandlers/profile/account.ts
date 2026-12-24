import type { NextApiRequest } from "next";
import { accountDeletionSchema } from "@/schemas/account/deletion";
import { adminAuth } from "@/lib/firebase/admin";
import { backupAndDeleteUser } from "@/lib/db/orchestrators/userDeletion";
import { err, ok } from "@/middlewares/api/apiResult";
import { invalidBody } from "@/middlewares/api/validationError";
import { usersRepo } from "@/lib/db/domains/users";
import { resultImagesRepo } from "@/lib/db/domains/resultImages";
import { deleteR2Object } from "@/lib/storage/r2";
import { type HandleOutcome } from "@/lib/subhandlers/shared";
export async function deleteAccount(
  req: NextApiRequest,
  uid: string,
): Promise<HandleOutcome<{ message: string }>> {
  const base = { targetUserId: uid, viewerId: uid };

  const parsed = accountDeletionSchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: invalidBody(parsed.error, accountDeletionSchema),
      ...base,
    };
  }

  const userName = await usersRepo.getUserName(uid);
  if (userName === null) {
    // DB削除は済んだが Firebase 削除が失敗して再試行されたケース。DBには無いが認証は
    // 残っているため、認証側の削除だけを完了させる（呼び出し元は本人のトークンで認証済み）
    return await deleteAuthOnly(uid, base);
  }
  if (parsed.data.confirmUserName !== userName) {
    return {
      result: err(400, "ユーザー名が一致しません。入力を確認してください。"),
      ...base,
    };
  }

  try {
    // 台帳は削除で消えるので、R2 に置いた画像の場所を先に控える
    const imageKeys = await resultImagesRepo.getKeysByUser(uid);
    // DBデータをバックアップ後、全テーブルから物理削除
    await backupAndDeleteUser(uid);
    await deleteGalleryObjects(imageKeys);
    // Firebase Authentication からも削除
    await adminAuth.deleteUser(uid);
    return { result: ok({ message: "アカウントを削除しました" }), ...base };
  } catch (error) {
    console.error("Account deletion error:", error);
    return {
      result: err(500, "アカウントの削除に失敗しました"),
      ...base,
    };
  }
}

/** 退会したユーザーのギャラリーの画像を R2 から消す。失敗しても退会は止めず、残ったものはログに出す */
async function deleteGalleryObjects(keys: string[]) {
  const results = await Promise.allSettled(
    keys.map((key) => deleteR2Object(key)),
  );
  const failed = keys.filter((_, i) => results[i].status === "rejected");
  if (failed.length > 0) {
    console.error("Gallery objects left after account deletion:", failed);
  }
}

async function deleteAuthOnly(
  uid: string,
  base: { targetUserId: string; viewerId: string },
): Promise<HandleOutcome<{ message: string }>> {
  try {
    await adminAuth.deleteUser(uid);
    return { result: ok({ message: "アカウントを削除しました" }), ...base };
  } catch (error: unknown) {
    if ((error as { code?: string }).code === "auth/user-not-found") {
      return { result: err(404, "User not found"), ...base };
    }
    console.error("Account deletion error:", error);
    return {
      result: err(500, "アカウントの削除に失敗しました"),
      ...base,
    };
  }
}
