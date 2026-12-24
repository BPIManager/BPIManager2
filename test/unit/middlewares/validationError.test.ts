import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { parseQuery, parseQueryV2 } from "@/lib/nextRequest/parseBody";
import { parseFilteredStatsQueryV2, parseStatsQuery, parseStatsQueryV2 } from "@/lib/nextRequest/parseStatsQueries";
import { err, writeV1Result, writeV2Result } from "@/middlewares/api/apiResult";
import { invalidBody } from "@/middlewares/api/validationError";
import type { ApiErrorDetails } from "@/types/api";

type Payload = { errorMessage?: string; message?: string; errorDetails?: ApiErrorDetails };

const run = <T>(fn: (res: never) => T) => {
  const res = { status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  const returned = fn(res as never);
  return { returned, status: res.status.mock.calls[0]?.[0], payload: res.json.mock.calls[0]?.[0] as Payload };
};

const schema = z.object({ version: z.enum(["33", "34"]), n: z.coerce.number().int() });
const failure = (s: z.ZodType, v: unknown) => invalidBody(s.safeParse(v).error!, s);

describe("検証エラーの詳細", () => {
  it("v1 は message だけを返す", () => {
    expect(run((res) => writeV1Result(res, failure(schema, {}))).payload).toEqual({ message: expect.any(String) });
    expect(run((res) => parseQuery(schema, {}, res)).payload).toEqual({ message: expect.any(String) });
  });

  it("v2 は同じ文言に、不正な項目と JSON Schema を足す", () => {
    const v1 = run((res) => parseQuery(schema, { version: "1", n: "x" }, res));
    const v2 = run((res) => parseQueryV2(schema, { version: "1", n: "x" }, res));
    expect(v2.status).toBe(400);
    expect(v2.payload).toMatchObject({ error: true, body: null, errorMessage: v1.payload.message });
    expect(v2.payload.errorDetails).toMatchObject({ in: "query", schema: { required: ["version", "n"] } });
    expect(v2.payload.errorDetails!.issues.map((i) => i.path)).toEqual([["version"], ["n"]]);
  });

  it("検証以外のエラーの形は変わらない", () => {
    expect(run((res) => writeV2Result(res, err(404, "x"))).payload).toEqual({ error: true, errorMessage: "x", body: null });
  });

  it("JSON Schema にできない型があっても 400 を返す", () => {
    const s = z.object({ d: z.custom<Date>((v) => v instanceof Date) });
    expect(failure(s, { d: 1 })).toMatchObject({ ok: false, status: 400 });
  });
});

describe("stats 系のクエリ", () => {
  const schemaOf = (parse: typeof parseStatsQueryV2, bad: Record<string, string>) =>
    z.fromJSONSchema(run((res) => parse(bad, res)).payload.errorDetails!.schema as never);
  const numeric = (q: Record<string, string[] | string>) =>
    Array.isArray(q.level) ? { ...q, level: q.level.map(Number) } : q;

  it("v1 と v2 で、受け付ける入力と文言が同じ", () => {
    for (const q of [{}, { version: "99" }, { level: "12" }, { level: "x" }, { difficulty: ["ANOTHER", "HYPER"] }, { difficulty: "NORMAL" }]) {
      const v1 = run((res) => parseStatsQuery(q, res));
      const v2 = run((res) => parseStatsQueryV2(q, res));
      expect(v2.returned).toEqual(v1.returned);
      expect(v2.payload?.errorMessage).toBe(v1.payload?.message);
    }
  });

  it.each([
    [{}, false],
    [{ level: [] }, false],
    [{ level: ["10"] }, false],
    [{ level: ["12"] }, true],
    [{ difficulty: ["ANOTHER"] }, true],
    [{ difficulty: ["NORMAL"] }, false],
    [{ level: ["12"], version: "99" }, false],
    [{ level: ["11", "12"], difficulty: ["HYPER"], version: "33" }, true],
  ] as [Record<string, string[] | string>, boolean][])("返す JSON Schema と検証の結果が一致する: %j", (q, accepted) => {
    expect(run((res) => parseFilteredStatsQueryV2(q, res)).returned !== null).toBe(accepted);
    expect(schemaOf(parseFilteredStatsQueryV2, {}).safeParse(numeric(q)).success).toBe(accepted);
  });
});

it("v2 のルートは、エラーを共通エンベロープを通さずに書かない", () => {
  const files = readdirSync("src/pages/api/v2", { recursive: true, encoding: "utf8" }).filter(
    (f) => f.endsWith(".ts") && /\.status\((4|5)\d{2}\)/.test(readFileSync(`src/pages/api/v2/${f}`, "utf8")),
  );
  expect(files).toEqual([]);
});
