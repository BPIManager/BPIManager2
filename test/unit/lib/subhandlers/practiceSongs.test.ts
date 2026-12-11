import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextApiRequest } from "next";

const findPracticeSongsMock = vi.fn();
vi.mock("@/lib/songElements/practice", () => ({ findPracticeSongs: (...a: unknown[]) => findPracticeSongsMock(...a) }));

const { handlePracticeSongs } = await import("@/lib/subhandlers/songs/practice");
const req = (query: Record<string, string>) => ({ query }) as unknown as NextApiRequest;

beforeEach(() => {
  vi.clearAllMocks();
  findPracticeSongsMock.mockResolvedValue([]);
});

describe("handlePracticeSongs", () => {
  it("要素とレベルを渡し、対象外のレベルは捨てる", async () => {
    expect(await handlePracticeSongs(req({ element: "jack", levels: "9,10,11" }))).toEqual({ ok: true, body: { element: "jack", items: [] } });
    expect(findPracticeSongsMock).toHaveBeenCalledWith("jack", [10, 11], 100);
  });

  it("件数は 1〜100 に収める", async () => {
    await handlePracticeSongs(req({ element: "jack", levels: "12", limit: "5" }));
    await handlePracticeSongs(req({ element: "jack", levels: "12", limit: "9999" }));
    await handlePracticeSongs(req({ element: "jack", levels: "12", limit: "x" }));
    expect(findPracticeSongsMock.mock.calls.map(([, , limit]) => limit)).toEqual([5, 100, 100]);
  });

  it("知らない要素・レベルなしは 400", async () => {
    expect(await handlePracticeSongs(req({ element: "nope", levels: "10" }))).toMatchObject({ ok: false, status: 400 });
    expect(await handlePracticeSongs(req({ element: "jack", levels: "9" }))).toMatchObject({ ok: false, status: 400 });
    expect(await handlePracticeSongs(req({ element: "jack" }))).toMatchObject({ ok: false, status: 400 });
    expect(findPracticeSongsMock).not.toHaveBeenCalled();
  });

  it("DB のエラーは 500", async () => {
    findPracticeSongsMock.mockRejectedValue(new Error("down"));
    expect(await handlePracticeSongs(req({ element: "jack", levels: "10" }))).toMatchObject({ ok: false, status: 500 });
  });
});
