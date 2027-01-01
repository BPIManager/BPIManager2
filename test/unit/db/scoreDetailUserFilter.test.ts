import { DummyDriver, Kysely, MysqlAdapter, MysqlIntrospector, MysqlQueryCompiler } from "kysely";
import { beforeEach, describe, expect, it, vi } from "vitest";

const queries = vi.hoisted(() => [] as { sql: string; parameters: readonly unknown[] }[]);
vi.mock("@/lib/db", () => ({
  db: new Kysely({
    dialect: {
      createAdapter: () => new MysqlAdapter(),
      createDriver: () => new DummyDriver(),
      createIntrospector: (db) => new MysqlIntrospector(db),
      createQueryCompiler: () => new MysqlQueryCompiler(),
    },
    log: (e) => void queries.push(e.query),
  }),
}));

const { scoreDetailRepo } = await import("@/lib/db/domains/scores/detail");

beforeEach(() => {
  queries.length = 0;
});

describe("getScoresWithDetails", () => {
  const range = { start: new Date(0), end: new Date(1) };
  it.each([
    ["指定なし", {}],
    ["targetTime が undefined", { targetTime: undefined }],
    ["batchIds が空", { batchIds: [] }],
    ["絞り込みだけ", { bpiMin: 10 }],
    ["targetTime", { targetTime: new Date(1) }],
    ["untilLogId", { untilLogId: 5 }],
    ["batchIds", { batchIds: ["b"] }],
    ["最終プレイの範囲", { onlyLastPlayedInRange: range }],
  ])("%s でも、返す行をそのユーザーの曲ごとの最新に絞る", async (_name, options) => {
    await scoreDetailRepo.getScoresWithDetails("me", "34", options);
    const { sql } = queries[0]!;
    // prev の結合にも userId の条件があるので、current の行を絞る部分だけを見る
    const current = sql.slice(sql.lastIndexOf("`isCurrent`"));
    expect(current).toMatch(/`userId` = \?/);
    expect(sql).toMatch(/`current`\.`logId` (= `latest_sc`\.`maxLogId`|in \(select max\(`logId`\))/);
  });
});
