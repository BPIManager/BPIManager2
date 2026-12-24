import { describe, expect, it } from "vitest";
import { trailUntil } from "@/utils/logs/trail";
import type { UpdateLog } from "@/types/logs/batches";

const log = (createdAt: string, totalBpi: number) =>
  ({ createdAt, totalBpi }) as UpdateLog;
const LOGS = [
  log("2026-12-03T00:00:00Z", 12),
  log("2026-12-02T00:00:00Z", 11),
  log("2026-12-01T00:00:00Z", 10),
];

describe("trailUntil", () => {
  it("その時点までを古い順に並べる", () => {
    expect(trailUntil(LOGS, "2026-12-02T00:00:00Z").map((p) => p.bpi)).toEqual([
      10, 11,
    ]);
  });
  it("時点が無ければすべて出す", () => {
    expect(trailUntil(LOGS, undefined).map((p) => p.bpi)).toEqual([10, 11, 12]);
  });
});
