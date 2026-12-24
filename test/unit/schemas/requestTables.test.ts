import { describe, expect, it } from "vitest";
import { accountDeletionSchema } from "@/schemas/account/deletion";
import { batchRadarGrowthQuerySchema, batchRadarGrowthSongsQuerySchema } from "@/schemas/batches/radarGrowth";
import { createFollowListBodySchema } from "@/schemas/followLists/create";
import { updateFollowListBodySchema } from "@/schemas/followLists/update";
import { followRequestSubmitSchema } from "@/schemas/followRequests/submit";
import { galleryUploadSchema } from "@/schemas/gallery/upload";
import { notificationsQuerySchema } from "@/schemas/notifications/query";
import { customGoalPreviewBodySchema } from "@/schemas/optimizeMemo/customPreview";
import { songContributionBodySchema } from "@/schemas/optimizeMemo/songContribution";
import { rivalFollowingScoresQuerySchema, scoreComparisonQuerySchema } from "@/schemas/rivals/following/scores/query";
import { rivalScoresQuerySchema } from "@/schemas/rivals/query";
import { rivalScoreDetailQuerySchema } from "@/schemas/rivals/rivalId/scores/query";
import { scoresManualBodySchema } from "@/schemas/scores/manual";
import { scoresUseOptionBodySchema } from "@/schemas/scores/useOption";

type Case = [name: string, input: unknown, ok: boolean];

const table = (schema: { safeParse: (v: unknown) => { success: boolean } }, cases: Case[]) =>
  it.each(cases)("%s", (_name, input, ok) => {
    expect(schema.safeParse(input).success).toBe(ok);
  });

describe("rivals", () => {
  const base = { userId: "me", rivalId: "you", version: "33" };

  describe("rivalScoresQuerySchema", () => {
    table(rivalScoresQuerySchema, [
      ["最小の指定を受理", base, true],
      ["ライバル側だけ別バージョンを受理", { ...base, rivalVersion: "INF" }, true],
      ["version なしを拒否（最新版で補わない）", { userId: "me", rivalId: "you" }, false],
      ["不正な rivalVersion を拒否", { ...base, rivalVersion: "1" }, false],
      ["rivalId が空なら拒否", { ...base, rivalId: "" }, false],
    ]);
  });

  describe("rivalScoreDetailQuerySchema", () => {
    table(rivalScoreDetailQuerySchema, [
      ["songId の文字列を数値にして受理", { ...base, songId: "12" }, true],
      ["songId が小数なら拒否", { ...base, songId: "1.5" }, false],
      ["songId なしを拒否", base, false],
    ]);
  });

  describe("rivalFollowingScoresQuerySchema", () => {
    const query = { userId: "me", version: "33", songId: "1" };
    const users = (n: number) => Array.from({ length: n }, (_, i) => `u${i}`);
    table(rivalFollowingScoresQuerySchema, [
      ["rivalId なしで受理", query, true],
      ["includeUserIds は 8 人まで", { ...query, includeUserIds: users(8) }, true],
      ["includeUserIds が 9 人なら拒否", { ...query, includeUserIds: users(9) }, false],
    ]);
    it("includeUserIds は省略すると空、1 件だけでも配列にする", () => {
      expect(rivalFollowingScoresQuerySchema.parse(query).includeUserIds).toEqual([]);
      expect(rivalFollowingScoresQuerySchema.parse({ ...query, includeUserIds: "a" }).includeUserIds).toEqual(["a"]);
    });
  });

  describe("scoreComparisonQuerySchema", () => {
    table(scoreComparisonQuerySchema, [
      ["limit が 100", { version: "33", limit: "100" }, true],
      ["limit が 101 なら拒否", { version: "33", limit: "101" }, false],
      ["limit が 0 なら拒否", { version: "33", limit: "0" }, false],
      ["version なしを拒否", {}, false],
    ]);
    it("省略した値を補う", () => {
      expect(scoreComparisonQuerySchema.parse({ version: "33" })).toMatchObject({ limit: 10, levels: [], difficulties: [], minDiff: 1, maxDiff: 30 });
    });
  });
});

describe("followLists", () => {
  describe("createFollowListBodySchema", () => {
    table(createFollowListBodySchema, [
      ["50 文字の名前を受理", { name: "a".repeat(50) }, true],
      ["51 文字の名前を拒否", { name: "a".repeat(51) }, false],
      ["空白だけの名前を拒否", { name: "  " }, false],
      ["isPublic の文字列を拒否", { name: "a", isPublic: "true" }, false],
    ]);
    it("公開するかを省略すると非公開にし、名前の前後の空白を除く", () => {
      expect(createFollowListBodySchema.parse({ name: " a " })).toEqual({ name: "a", isPublic: false });
    });
  });

  describe("updateFollowListBodySchema", () => {
    table(updateFollowListBodySchema, [
      ["名前だけを受理", { name: "a" }, true],
      ["非公開への変更だけを受理", { isPublic: false }, true],
      ["変更が無ければ拒否", {}, false],
      ["空の名前を拒否", { name: "" }, false],
    ]);
  });
});

describe("followRequestSubmitSchema", () => {
  table(followRequestSubmitSchema, [
    ["token あり", { token: "t" }, true],
    ["token が空なら拒否", { token: "" }, false],
    ["token なしを拒否", {}, false],
  ]);
});

describe("notificationsQuerySchema", () => {
  table(notificationsQuerySchema, [
    ["種類の指定を受理", { type: "overtaken", page: "2", limit: "100" }, true],
    ["未知の種類を拒否", { type: "like" }, false],
    ["負のページを拒否", { page: "-1" }, false],
    ["limit が 101 なら拒否", { limit: "101" }, false],
  ]);
  it("省略した値を補う", () => {
    expect(notificationsQuerySchema.parse({})).toEqual({ type: "all", page: 0, limit: 20 });
  });
});

describe("accountDeletionSchema", () => {
  table(accountDeletionSchema, [
    ["確認の名前あり", { confirmUserName: "me" }, true],
    ["確認の名前が空なら拒否", { confirmUserName: "" }, false],
    ["確認の名前なしを拒否", {}, false],
  ]);
});

describe("batchRadarGrowth", () => {
  const base = { userId: "u", batchId: "b", version: "33" };
  describe("batchRadarGrowthQuerySchema", () => {
    table(batchRadarGrowthQuerySchema, [
      ["最小の指定を受理", base, true],
      ["未知の期間を拒否", { ...base, type: "year" }, false],
      ["version なしを拒否", { userId: "u", batchId: "b" }, false],
    ]);
  });
  describe("batchRadarGrowthSongsQuerySchema", () => {
    table(batchRadarGrowthSongsQuerySchema, [
      ["レーダーのカテゴリを受理", { ...base, category: "SCRATCH" }, true],
      ["未知のカテゴリを拒否", { ...base, category: "scratch" }, false],
      ["カテゴリなしを拒否", base, false],
    ]);
  });
});

describe("optimizeMemo", () => {
  const targets = (n: number, t: object) => ({ targets: Array.from({ length: n }, () => t) });
  describe("customGoalPreviewBodySchema", () => {
    const t = { songId: 1, toExScore: 0 };
    table(customGoalPreviewBodySchema, [
      ["2000 曲まで受理", targets(2000, t), true],
      ["2001 曲なら拒否", targets(2001, t), false],
      ["0 曲なら拒否", targets(0, t), false],
      ["負のスコアを拒否", targets(1, { songId: 1, toExScore: -1 }), false],
    ]);
  });
  describe("songContributionBodySchema", () => {
    table(songContributionBodySchema, [
      ["未プレイ（null）を受理", targets(1, { songId: 1, baselineExScore: null }), true],
      ["当時のスコアの省略を拒否", targets(1, { songId: 1 }), false],
    ]);
  });
});

describe("scores", () => {
  describe("scoresManualBodySchema", () => {
    const base = { songId: 1, songDomain: "bpi", version: "33", exScore: 1234 };
    table(scoresManualBodySchema, [
      ["最小の指定を受理", base, true],
      ["使用オプションとミスカウントの null を受理", { ...base, useOption: null, missCount: null }, true],
      ["songDomain なしを拒否", { ...base, songDomain: undefined }, false],
      ["負のスコアを拒否", { ...base, exScore: -1 }, false],
      ["使用オプションが 33 文字なら拒否", { ...base, useOption: "a".repeat(33) }, false],
    ]);
  });
  describe("scoresUseOptionBodySchema", () => {
    const base = { logId: 1, songDomain: "allSongs" };
    table(scoresUseOptionBodySchema, [
      ["null（未設定に戻す）を受理", { ...base, useOption: null }, true],
      ["省略は拒否（未設定に戻すのと区別する）", base, false],
      ["空文字を拒否", { ...base, useOption: " " }, false],
      ["logId が 0 なら拒否", { ...base, logId: 0, useOption: null }, false],
    ]);
  });
});

describe("galleryUploadSchema", () => {
  const image = { contentType: "image/webp", bytes: 1, width: 1, height: 1 };
  table(galleryUploadSchema, [
    ["画像 1 枚を受理", { turnstileToken: "t", images: [image] }, true],
    ["画像なしを拒否", { turnstileToken: "t", images: [] }, false],
    ["画像でない種類を拒否", { turnstileToken: "t", images: [{ ...image, contentType: "text/html" }] }, false],
    ["SVG を拒否", { turnstileToken: "t", images: [{ ...image, contentType: "image/svg+xml" }] }, false],
    ["Turnstile のトークンなしを拒否", { images: [image] }, false],
  ]);
});
