import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextApiRequest } from "next";

const getPracticeSongsMock = vi.fn();
vi.mock("@/lib/db/aggregates/songElements", () => ({
  songElementsRepo: { getPracticeSongs: (...a: unknown[]) => getPracticeSongsMock(...a) },
}));

const { handlePracticeSongs } = await import("@/lib/subhandlers/songs/practice");
const req = (query: Record<string, string>) => ({ query }) as unknown as NextApiRequest;

beforeEach(() => {
  vi.clearAllMocks();
  getPracticeSongsMock.mockResolvedValue([]);
});

describe("handlePracticeSongs", () => {
  it("要素とレベルを渡し、対象外のレベルは捨てる", async () => {
    expect(await handlePracticeSongs(req({ element: "jack", levels: "9,10,11" }))).toEqual({ ok: true, body: { element: "jack", items: [] } });
    expect(getPracticeSongsMock).toHaveBeenCalledWith({ element: "jack", levels: [10, 11], limit: 100 });
  });

  it("件数は 1〜100 に収める", async () => {
    await handlePracticeSongs(req({ element: "jack", levels: "12", limit: "5" }));
    await handlePracticeSongs(req({ element: "jack", levels: "12", limit: "9999" }));
    await handlePracticeSongs(req({ element: "jack", levels: "12", limit: "x" }));
    expect(getPracticeSongsMock.mock.calls.map(([q]) => q.limit)).toEqual([5, 100, 100]);
  });

  it("知らない要素・レベルなしは 400", async () => {
    expect(await handlePracticeSongs(req({ element: "nope", levels: "10" }))).toMatchObject({ ok: false, status: 400 });
    expect(await handlePracticeSongs(req({ element: "jack", levels: "9" }))).toMatchObject({ ok: false, status: 400 });
    expect(await handlePracticeSongs(req({ element: "jack" }))).toMatchObject({ ok: false, status: 400 });
    expect(getPracticeSongsMock).not.toHaveBeenCalled();
  });

  it("DB のエラーは 500", async () => {
    getPracticeSongsMock.mockRejectedValue(new Error("down"));
    expect(await handlePracticeSongs(req({ element: "jack", levels: "10" }))).toMatchObject({ ok: false, status: 500 });
  });
});
