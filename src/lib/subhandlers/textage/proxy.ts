import { err, ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";

const TEXTAGE_ORIGIN = "https://textage.cc/";
/** 取りに行くのは譜面ページと曲一覧・レベル表（score/ の下）だけ */
const ALLOWED_PATH = /^score\/[\w.-]+(\/[\w.-]+)*$/;

/**
 * textage の score/ の下のファイルを、Shift_JIS のバイト列のまま取る。
 * @param segments /textage/ より後のパスの各部分
 */
export async function fetchTextage(segments: string[] | string | undefined): Promise<HandlerResult<Buffer>> {
  const path = [segments ?? []].flat().join("/");
  if (!ALLOWED_PATH.test(path) || path.split("/").includes("..")) return err(400, "Bad Request");
  const res = await fetch(TEXTAGE_ORIGIN + path).catch(() => null);
  if (!res) return err(502, "Bad Gateway");
  if (!res.ok) return err(res.status === 404 ? 404 : 502, res.status === 404 ? "Not Found" : "Bad Gateway");
  return ok(Buffer.from(await res.arrayBuffer()));
}
