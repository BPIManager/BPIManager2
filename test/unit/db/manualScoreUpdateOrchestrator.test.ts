import { describe, it, expect, vi, beforeEach } from "vitest";
import { createTransactionalDbSpy, callsFor } from "../helpers/dbQuerySpy";
import { getManualBatchPrefix } from "@/lib/scores/manualBatchId";

const { dbHolder } = vi.hoisted(() => ({
  dbHolder: {
    current: null as ReturnType<
      typeof import("../helpers/dbQuerySpy")["createTransactionalDbSpy"]
    > | null,
  },
}));

vi.mock("@/lib/db", () => ({
  get db() {
    return dbHolder.current!.db;
  },
}));

const { saveManualScoreUpdate } = await import(
  "@/lib/db/orchestrators/manualScoreUpdate"
);

const { latestScoresRepo } = await import("@/lib/db/domains/scores/latest");
const { allScoresRepo } = await import("@/lib/db/domains/allScores");

describe("manualScoreUpdateOrchestrator.saveManualScoreUpdate", () => {
  // ロック内の再読み取りは、DB スパイが行を返す形式と合わないため空の記録を返す
  beforeEach(() => {
    vi.spyOn(latestScoresRepo, "getLatestScores").mockResolvedValue([]);
    vi.spyOn(allScoresRepo, "getLatestAllScores").mockResolvedValue([]);
  });

  it("scores.batchIdはlogs.batchIdへの外部キーのため、logs/userStatusLogsをscoresより先にinsertすること", async () => {
    const spy = createTransactionalDbSpy(undefined);
    dbHolder.current = spy;

    await saveManualScoreUpdate({
      userId: "user-1",
      version: "34",
      score: {
        songId: 1,
        definitionId: 10,
        exScore: 900,
        bpi: 50,
        clearState: "HARD",
        missCount: 0,
      },
      computeTotalBpi: () => 50,
    });

    const insertCalls = callsFor(spy.calls, "insertInto").map((c) => c.args[0]);
    const logsIndex = insertCalls.indexOf("logs");
    const scoresIndex = insertCalls.indexOf("scores");

    expect(logsIndex).toBeGreaterThanOrEqual(0);
    expect(scoresIndex).toBeGreaterThanOrEqual(0);
    expect(logsIndex).toBeLessThan(scoresIndex);
  });

  it("logsの現在最新batchIdが今日の手動プレフィックスと一致する場合、そのbatchIdをそのまま使い回すこと", async () => {
    const prefix = getManualBatchPrefix("user-1", "34");
    const spy = createTransactionalDbSpy({ batchId: prefix });
    dbHolder.current = spy;

    const { batchId } = await saveManualScoreUpdate({
      userId: "user-1",
      version: "34",
      score: {
        songId: 1,
        definitionId: 10,
        exScore: 900,
        bpi: 50,
        clearState: "HARD",
        missCount: 0,
      },
      computeTotalBpi: () => 50,
    });

    expect(batchId).toBe(prefix);
  });

  it("logsの現在最新batchIdが今日の手動プレフィックスと不一致（CSVインポート等が割り込んだ）の場合、重複を避けて新しいbatchIdを発行すること", async () => {
    const prefix = getManualBatchPrefix("user-1", "34");
    // CSVインポート由来のランダムUUID風batchId(今日の手動プレフィックスとは無関係)
    const spy = createTransactionalDbSpy(undefined, {
      batchId: "29661a97-0f8f-435b-ac31-980864e35687",
    });
    dbHolder.current = spy;

    const { batchId } = await saveManualScoreUpdate({
      userId: "user-1",
      version: "34",
      score: {
        songId: 1,
        definitionId: 10,
        exScore: 900,
        bpi: 50,
        clearState: "HARD",
        missCount: 0,
      },
      computeTotalBpi: () => 50,
    });

    // プレフィックスは維持しつつ、bareなプレフィックス自体（既にlogsで使用済みの
    // 可能性がある値）とは異なる新規IDが発行される（logs.batchIdのUNIQUE制約と
    // の重複を避けるため）
    expect(batchId.startsWith(prefix)).toBe(true);
    expect(batchId).not.toBe(prefix);
  });

  it("allScoreのみ（☆10以下）の場合、logs/userStatusLogs/scoresは一切書き込まないこと", async () => {
    const spy = createTransactionalDbSpy(undefined);
    dbHolder.current = spy;

    const { totalBpi } = await saveManualScoreUpdate({
      userId: "user-1",
      version: "34",
      allScore: {
        songId: 900,
        exScore: 200,
        bpi: null,
        clearState: "EASY",
        missCount: 1,
      },
    });

    expect(totalBpi).toBeNull();
    const insertCalls = callsFor(spy.calls, "insertInto").map((c) => c.args[0]);
    expect(insertCalls).toEqual(["allScores"]);
  });

  it("allScoreのみの場合、allScores自体から最新の手動batchIdを判定し再利用すること(#447)", async () => {
    const prefix = getManualBatchPrefix("user-1", "34");
    const spy = createTransactionalDbSpy({ batchId: prefix });
    dbHolder.current = spy;

    const { batchId } = await saveManualScoreUpdate({
      userId: "user-1",
      version: "34",
      allScore: {
        songId: 900,
        exScore: 200,
        bpi: null,
        clearState: "EASY",
        missCount: 1,
      },
    });

    // logsテーブルには一切触れていないので、allScores側の最新batchId
    // (トランザクション内で読み取ったもの)がそのまま再利用される
    expect(batchId).toBe(prefix);
    const selectFromCalls = callsFor(spy.calls, "selectFrom").map(
      (c) => c.args[0],
    );
    expect(selectFromCalls).toContain("allScores");
    expect(selectFromCalls).not.toContain("logs");
  });
});

describe("manualScoreUpdateOrchestrator: ロック内の再判定", () => {
  it("読み取り後に自己ベストが上がっていても、保存する EX・ランプを下げないこと", async () => {
    vi.spyOn(latestScoresRepo, "getLatestScores").mockResolvedValue([
      { songId: 1, exScore: 2000, clearState: "HARD CLEAR", missCount: 30 },
    ] as never);
    dbHolder.current = createTransactionalDbSpy(undefined);
    const upsert = vi.spyOn(
      (await import("@/lib/db/domains/scores/write")).scoreWriteRepo,
      "upsertManual",
    );
    const bpiOf = vi.fn((ex: number) => ex / 10);

    await saveManualScoreUpdate({
      userId: "user-1",
      version: "34",
      score: { songId: 1, definitionId: 10, exScore: 1900, bpi: 190, clearState: "CLEAR", missCount: 40 },
      bpiOf,
      computeTotalBpi: () => 50,
    });

    const saved = upsert.mock.calls[0][1];
    expect(saved).toMatchObject({ exScore: 2000, clearState: "HARD CLEAR", missCount: 30, bpi: 200 });
    expect(bpiOf).toHaveBeenCalledWith(2000);
  });
});
