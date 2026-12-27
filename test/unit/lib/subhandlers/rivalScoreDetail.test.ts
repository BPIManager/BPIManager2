import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextApiRequest } from "next";

const checkProfileAccess = vi.fn();
const getRivalComparisonScores = vi.fn();
vi.mock("@/middlewares/api/withApiOnProfile", () => ({ checkProfileAccess }));
vi.mock("@/lib/db/aggregates/rivalScores/pairwise", () => ({
  rivalPairwiseRepo: { getRivalComparisonScores },
}));

const { handleRivalScoreDetail } = await import(
  "@/lib/subhandlers/rivals/rivalScoreDetail"
);

const req = {
  query: {
    userId: "target",
    rivalId: "rival",
    songId: "1",
    version: "33",
    levels: "12",
    difficulties: "ANOTHER",
  },
} as unknown as NextApiRequest;

/** 見られない人の id を渡す */
const deny = (id: string | null) =>
  checkProfileAccess.mockImplementation(async (_req, userId: string) =>
    userId === id
      ? { hasAccess: false, viewerId: "me", status: 403, message: "Private" }
      : { hasAccess: true, viewerId: "me" },
  );

describe("handleRivalScoreDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getRivalComparisonScores.mockResolvedValue([]);
  });

  it.each(["target", "rival"])(
    "%s が閲覧不可なら、DB を引かずに断る",
    async (id) => {
      deny(id);
      const { result } = await handleRivalScoreDetail(req);
      expect(result.ok).toBe(false);
      expect(result).not.toMatchObject({ status: 404 });
      expect(getRivalComparisonScores).not.toHaveBeenCalled();
    },
  );

  it("両方とも閲覧できれば比較を引く", async () => {
    deny(null);
    const { result } = await handleRivalScoreDetail(req);
    expect(getRivalComparisonScores).toHaveBeenCalledOnce();
    expect(result).toMatchObject({ ok: false, status: 404 });
  });
});
