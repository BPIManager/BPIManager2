import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextApiRequest } from "next";

const findRecommendedSongs = vi.hoisted(() => vi.fn());
vi.mock("@/lib/tickets/recommendedSongs", () => ({ findRecommendedSongs }));

import { handleRecommendedOptions } from "@/lib/subhandlers/songs/recommendedOptions";

const get = (query: Record<string, string | string[]>) => handleRecommendedOptions({ query } as unknown as NextApiRequest);

beforeEach(() => {
  vi.clearAllMocks();
  findRecommendedSongs.mockResolvedValue(Array.from({ length: 70 }, (_, songId) => ({ songId })));
});

describe("handleRecommendedOptions", () => {
  it("絞り込みを渡し、1 ページ分と全体の件数を返す", async () => {
    const r = await get({ option: "MIRROR", side: "2P", level: ["11", "12"], difficulty: "ANOTHER", offset: "60", limit: "30" });
    expect(findRecommendedSongs).toHaveBeenCalledWith({ option: "MIRROR", side: "2P", levels: [11, 12], difficulties: ["ANOTHER"] });
    expect(r).toMatchObject({ ok: true, body: { total: 70 } });
    expect(r.ok && r.body.items.map((s) => s.songId)).toEqual(Array.from({ length: 10 }, (_, i) => 60 + i));
  });

  it("プレーサイドは 1P、難易度はすべて、件数は 30 が既定", async () => {
    const r = await get({ option: "S-RANDOM", level: "12" });
    expect(findRecommendedSongs).toHaveBeenCalledWith({ option: "S-RANDOM", side: "1P", levels: [12], difficulties: [] });
    expect(r.ok && r.body.items).toHaveLength(30);
  });

  it.each([
    ["オプションなし", { level: "12" }],
    ["知らないオプション", { option: "H-RANDOM", level: "12" }],
    ["レベルなし", { option: "RANDOM" }],
    ["対象外のレベル", { option: "RANDOM", level: "10" }],
    ["対象外の難易度", { option: "RANDOM", level: "12", difficulty: "NORMAL" }],
    ["多すぎる件数", { option: "RANDOM", level: "12", limit: "1000" }],
  ])("%s は 400", async (_, query) => {
    expect(await get(query as Record<string, string>)).toMatchObject({ ok: false, status: 400 });
    expect(findRecommendedSongs).not.toHaveBeenCalled();
  });

  it("DB のエラーは 500", async () => {
    findRecommendedSongs.mockRejectedValue(new Error("down"));
    expect(await get({ option: "RANDOM", level: "12" })).toMatchObject({ ok: false, status: 500 });
  });
});
