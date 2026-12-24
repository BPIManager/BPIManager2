import type { NextApiRequest, NextApiResponse } from "next";
import type { ZodSchema } from "zod";
import { writeV2Result } from "@/middlewares/api/apiResult";
import { invalidQuery } from "@/middlewares/api/validationError";

export function parseBody<T>(
  schema: ZodSchema<T>,
  body: unknown,
  res: NextApiResponse,
): T | null {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ message: parsed.error.issues[0]?.message ?? "Invalid request body" });
    return null;
  }
  return parsed.data;
}

export function parseQuery<T>(
  schema: ZodSchema<T>,
  query: NextApiRequest["query"],
  res: NextApiResponse,
): T | null {
  const parsed = schema.safeParse(query);
  if (!parsed.success) {
    res
      .status(400)
      .json({ message: parsed.error.issues[0]?.message ?? "Invalid query parameters" });
    return null;
  }
  return parsed.data;
}

/** API v2 用の parseQuery。不正なときは詳細つきの共通エンベロープで 400 を返す */
export function parseQueryV2<T>(
  schema: ZodSchema<T>,
  query: NextApiRequest["query"],
  res: NextApiResponse,
): T | null {
  const parsed = schema.safeParse(query);
  if (parsed.success) return parsed.data;
  writeV2Result(res, invalidQuery(parsed.error, schema));
  return null;
}
