import { describe, it, expect, vi } from "vitest";

vi.mock("node-cron", () => ({ default: { schedule: vi.fn() } }));
vi.mock("@/lib/cron/metrics", () => ({}));
vi.mock("@/lib/cron/metrics/info", () => ({}));
vi.mock("@/lib/cron/arena", () => ({}));
vi.mock("@/lib/cron/radar", () => ({}));
vi.mock("@/lib/cron/songRanking", () => ({}));
vi.mock("@/lib/cron/sitemaps", () => ({}));
vi.mock("@/lib/cron/chartElements", () => ({}));
vi.mock("@/lib/cache/arenaAverages", () => ({}));

const { runCronJob } = await import("@/lib/cron/job");

describe("runCronJob", () => {
  it("同じ key のジョブが実行中なら後発をスキップすること", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    let release!: () => void;
    const first = vi.fn(() => new Promise<void>((r) => (release = r)));
    const second = vi.fn(async () => {});

    const p1 = runCronJob("a (daily)", first, "a");
    await runCronJob("a (live)", second, "a");
    expect(second).not.toHaveBeenCalled();

    release();
    await p1;
    await runCronJob("a (live)", second, "a");
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("失敗しても実行中扱いが残らないこと", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    await runCronJob("b", async () => {
      throw new Error("x");
    });
    const next = vi.fn(async () => {});
    await runCronJob("b", next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
