import { z } from "zod";
import type { ApiErrorDetails, HandlerResult } from "@/types/api";

interface InvalidParamsOptions {
  in: ApiErrorDetails["in"];
  /** 検証エラーに文言が無いときに使う */
  fallback?: string;
  /** 検証エラーの文言を使わず、この文言に固定する */
  message?: string;
}

const jsonSchemaCache = new WeakMap<z.ZodType, unknown>();

/** 受け付けるパラメータの JSON Schema。変換できない型があるときは undefined（エラー応答は必ず返す） */
export function toParamsJsonSchema(schema: z.ZodType): unknown {
  if (!jsonSchemaCache.has(schema)) {
    let json: unknown;
    try {
      json = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" });
    } catch {
      json = undefined;
    }
    jsonSchemaCache.set(schema, json);
  }
  return jsonSchemaCache.get(schema);
}

/**
 * zod の検証エラーを 400 の結果にする。詳細は v2 だけが返し、v1 は message だけを返す。
 *
 * @param schema - 検証に使ったスキーマ。応答の JSON Schema も同じものから作る
 */
export function invalidParams(
  error: z.ZodError,
  schema: z.ZodType,
  options: InvalidParamsOptions,
): HandlerResult<never> {
  const jsonSchema = toParamsJsonSchema(schema);
  return {
    ok: false,
    status: 400,
    message:
      options.message ??
      error.issues[0]?.message ??
      options.fallback ??
      "Invalid parameters",
    details: {
      in: options.in,
      issues: error.issues.map((i) => ({
        path: i.path.filter((p) => typeof p !== "symbol"),
        code: i.code,
        message: i.message,
      })),
      ...(jsonSchema ? { schema: jsonSchema } : {}),
    },
  };
}

export const invalidQuery = (error: z.ZodError, schema: z.ZodType, message?: string) =>
  invalidParams(error, schema, { in: "query", fallback: "Invalid query parameters", message });

export const invalidBody = (error: z.ZodError, schema: z.ZodType, message?: string) =>
  invalidParams(error, schema, { in: "body", fallback: "Invalid request body", message });
