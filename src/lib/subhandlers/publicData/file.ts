import fs from "fs/promises";
import path from "path";
import { err, ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";

const DATA_ROOT = path.join(process.cwd(), "public/data");

/**
 * public/data 配下の JSON を絶対パスに直す。配下から出るパス・JSON 以外は null。
 * @param segments /data/ より後のパスの各部分
 */
export function resolvePublicDataPath(
  segments: string[] | string | undefined,
): string | null {
  const rel = [segments ?? []].flat().join("/");
  if (!rel.endsWith(".json")) return null;
  const abs = path.resolve(DATA_ROOT, rel);
  return abs.startsWith(DATA_ROOT + path.sep) ? abs : null;
}

/**
 * cron が起動後に作った public/data のファイルを返す。
 * next start は起動時点の public 一覧にあるファイルしか配信しないため、ここで補う。
 * @param segments /data/ より後のパスの各部分
 */
export async function readPublicDataFile(
  segments: string[] | string | undefined,
): Promise<HandlerResult<string>> {
  const abs = resolvePublicDataPath(segments);
  if (!abs) return err(404, "Not Found");
  try {
    return ok(await fs.readFile(abs, "utf-8"));
  } catch {
    return err(404, "Not Found");
  }
}
