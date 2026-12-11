import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextApiRequest } from "next";
import {
  handleSongList,
  handleUserSongRanking,
  handleUserSongSimilar,
} from "@/lib/subhandlers/userSongs";

const getSongListMock = vi.fn();
const findSimilarSongsMock = vi.fn();
const getSongRankingMock = vi.fn();

vi.mock("@/lib/db/domains/songs/search", () => ({
  songSearchRepo: {
    getSongList: (...a: unknown[]) => getSongListMock(...a),
  },
}));
vi.mock("@/lib/songElements/similar", () => ({
  findSimilarSongs: (...a: unknown[]) => findSimilarSongsMock(...a),
}));
vi.mock("@/lib/songElements/profiles", () => ({
  withElements: async (songs: object[]) => songs.map((s) => ({ ...s, elements: null })),
}));
vi.mock("@/lib/db/aggregates/stats/songTables", () => ({
  statsSongTablesRepo: {
    getSongRanking: (...a: unknown[]) => getSongRankingMock(...a),
  },
}));

const req = (query: Record<string, unknown>) =>
  ({ query }) as unknown as NextApiRequest;
const access = {
  hasAccess: true,
  viewerId: "v",
  user: { userId: "target", isPublic: 1 },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("handleSongList", () => {
  it("曲リストに要素を付けて ok、viewerId は access 由来", async () => {
    getSongListMock.mockResolvedValue([{ songId: 1 }]);
    const { result, viewerId, targetUserId } = await handleSongList(
      req({ userId: "target", version: "31" }),
      access,
    );
    expect(result).toEqual({ ok: true, body: [{ songId: 1, elements: null }] });
    expect(viewerId).toBe("v");
    expect(targetUserId).toBe("target");
    expect(getSongListMock).toHaveBeenCalledWith("31");
  });

  it("不正な version は最新へフォールバック", async () => {
    getSongListMock.mockResolvedValue([]);
    await handleSongList(req({ userId: "target", version: "zzz" }), access);
    expect(getSongListMock.mock.calls[0][0]).not.toBe("zzz");
  });
});

describe("handleUserSongRanking", () => {
  it("songId が数値でなければ err(400)", async () => {
    const { result } = await handleUserSongRanking(
      req({ userId: "target", songId: "x" }),
      access,
    );
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("正常時は access.user.userId を viewer として取得し ok", async () => {
    getSongRankingMock.mockResolvedValue({ rows: [] });
    const { result } = await handleUserSongRanking(
      req({ userId: "target", songId: "9", version: "31" }),
      access,
    );
    expect(result).toEqual({ ok: true, body: { rows: [] } });
    expect(getSongRankingMock).toHaveBeenCalledWith(9, "31", "target");
  });
});

describe("handleUserSongSimilar", () => {
  it("songId が数値でなければ err(400)", async () => {
    const { result } = await handleUserSongSimilar(
      req({ userId: "target", songId: "x" }),
      access,
    );
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("limit は 1..50 にクランプ", async () => {
    findSimilarSongsMock.mockResolvedValue([]);
    await handleUserSongSimilar(
      req({ userId: "t", songId: "9", version: "31", limit: "999" }),
      access,
    );
    expect(findSimilarSongsMock).toHaveBeenCalledWith(9, "31", { limit: 50 });
  });
});
