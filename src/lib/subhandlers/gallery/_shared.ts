import type { HandlerResult } from "@/types/api";

/** gallery ドメインの subhandler 共通型 */
export interface HandleOutcome<T> {
  result: HandlerResult<T>;
  targetUserId: string;
  viewerId: string | null;
}

/** id は uuid のみ。R2 の置き場所に使うので形を固定する */
export const IMAGE_ID = /^[0-9a-f-]{36}$/;
