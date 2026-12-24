import { latestVersion, IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import { z } from "zod";

/**
 * IIDXバージョンのクエリパラメータ用共通スキーマ。
 * 未指定は最新バージョン。無効値は黙って受け入れず、検証エラー（400）にする。
 */
export const iidxVersionQuerySchema = z
  .string()
  .refine(
    (v): v is (typeof IIDX_VERSIONS)[number] =>
      (IIDX_VERSIONS as readonly string[]).includes(v),
    { message: "Missing or invalid version parameter." },
  )
  .meta({ enum: [...IIDX_VERSIONS] })
  .default(latestVersion);
