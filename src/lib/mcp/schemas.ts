import { z } from "zod";
import { CLEAR_STATES } from "@/constants/iidx/clearLamps";
import { scoresQuerySchema } from "@/schemas/scores/query";
import type { ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { CHART_MARK_KINDS } from "@/utils/songs/chartMarks";
import { COMPARE_ORDERS } from "@/lib/analytics/rankSongs";
import { COMPARE_TARGET_KINDS, MAX_ANALYTICS_TARGETS } from "@/constants/logic/analyticsComparison";
import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import { PLAY_OPTIONS } from "@/types/songs/playOptions";
import { IIDX_LEVELS, IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";

// MCP の応答は LLM の会話コンテキストを消費するため、MCP 側のみ既定の件数上限を設ける（limit を明示された場合はそれを尊重する）。
export const MCP_SCORES_DEFAULT_LIMIT = 100;
export const MCP_LIST_DEFAULT_LIMIT = 50;
export const DASHBOARD_DEFAULT_HISTORY_DAYS = 30;
export const DASHBOARD_DEFAULT_TOP_SONGS_LIMIT = 10;

export const mcpVersionSchema = scoresQuerySchema.shape.version;

export const mcpScoresQuerySchema = scoresQuerySchema.extend({
  limit: z.coerce
    .number()
    .int()
    .positive()
    .default(MCP_SCORES_DEFAULT_LIMIT)
    .describe(
      `返却する最大件数（デフォルト${MCP_SCORES_DEFAULT_LIMIT}件）。絞り込み条件と組み合わせて必要な範囲だけ取得すること。`,
    ),
});

export const mcpUserScoresQuerySchema = mcpScoresQuerySchema.extend({
  userId: z
    .string()
    .min(1)
    .describe("スコアを取得する対象ユーザーのuserId（search_usersやget_my_followsの結果から取得できる）"),
});

export const searchUsersSchema = z.object({
  query: z
    .string()
    .optional()
    .describe(
      "ユーザー名またはIIDX IDの部分一致検索。IIDX IDは常に半角数字8桁のみで構成されるため、" +
        "IIDX IDで検索する場合は数字8桁をそのまま指定すること（ハイフンや空白を含めない）。",
    ),
  djName: z
    .string()
    .trim()
    .min(1)
    .max(16)
    .optional()
    .describe(
      "ゲーム内のDJ NAMEの完全一致（大文字・小文字と全角・半角は区別しない）。公式アリーナのランキングに載っている人だけが対象",
    ),
  arenaClass: z
    .string()
    .optional()
    .describe("アリーナクラス（皆伝/中伝など）の完全一致フィルタ"),
  version: mcpVersionSchema,
  limit: z.coerce
    .number()
    .int()
    .positive()
    .default(MCP_LIST_DEFAULT_LIMIT)
    .describe(`返却する最大件数（デフォルト${MCP_LIST_DEFAULT_LIMIT}件）`),
});

export const myFollowsSchema = z.object({
  version: mcpVersionSchema,
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .default(MCP_LIST_DEFAULT_LIMIT)
    .describe(`1ページあたりの最大件数（デフォルト${MCP_LIST_DEFAULT_LIMIT}件）`),
});

export const searchSongsSchema = z.object({
  version: mcpVersionSchema,
  title: z.string().optional().describe("楽曲タイトルの部分一致検索"),
  difficulty: z
    .string()
    .optional()
    .describe("難易度表記の完全一致（例: NORMAL, HYPER, ANOTHER, LEGGENDARIA）"),
  difficultyLevel: z.coerce.number().int().min(1).max(12).optional(),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .default(MCP_LIST_DEFAULT_LIMIT)
    .describe(`返却する最大件数（デフォルト${MCP_LIST_DEFAULT_LIMIT}件）`),
});

export const LAMP_STATES = CLEAR_STATES.map((s) => s.value) as [
  string,
  ...string[],
];

export const updateMyScoreSchema = z.object({
  songId: z
    .coerce.number()
    .int()
    .positive()
    .describe("更新対象の楽曲songId（search_songsの結果から取得すること）"),
  version: mcpVersionSchema,
  exScore: z.coerce.number().int().min(0),
  clearState: z.enum(LAMP_STATES),
  missCount: z.coerce.number().int().min(0).optional(),
});

export const dashboardSchema = z.object({
  version: mcpVersionSchema,
  levels: z
    .array(z.enum(IIDX_LEVELS))
    .optional()
    .default([...IIDX_LEVELS])
    .describe(
      `集計対象の難易度レベル（"11"または"12"、複合指定可。省略時は${IIDX_LEVELS.join("/")}の両方が対象）。` +
        `totalBpi/estimatedRank（総合BPI本体）は皆伝ランキングの公式ルール上、常にレベル12のみで計算されるため` +
        `このパラメータの影響を受けない。totalBpiHistory/dailyBpi/strongSongs/weakSongs/closeRivalSongsの` +
        `絞り込みにのみ影響する。`,
    ),
  difficulties: z
    .array(z.enum(IIDX_DIFFICULTIES))
    .optional()
    .default([])
    .describe(
      `集計対象の難易度種別（HYPER/ANOTHER/LEGGENDARIA、複合指定可。空配列（デフォルト）は全難易度が対象）。` +
        `levelsと同様、totalBpi/estimatedRankには影響せず、それ以外の集計項目にのみ影響する。`,
    ),
  historyDays: z.coerce
    .number()
    .int()
    .positive()
    .max(90)
    .default(DASHBOARD_DEFAULT_HISTORY_DAYS)
    .describe(
      `総合BPIの日別推移・単日BPIを遡る日数（デフォルト${DASHBOARD_DEFAULT_HISTORY_DAYS}日、最大90日）。`,
    ),
  topSongsLimit: z.coerce
    .number()
    .int()
    .positive()
    .max(30)
    .default(DASHBOARD_DEFAULT_TOP_SONGS_LIMIT)
    .describe(
      `得意曲/苦手曲/ライバル僅差曲それぞれの返却件数（デフォルト${DASHBOARD_DEFAULT_TOP_SONGS_LIMIT}件）。`,
    ),
});

export const songRivalsSchema = z.object({
  songId: z
    .coerce.number()
    .int()
    .positive()
    .describe("対象楽曲のsongId（search_songsの結果から取得すること）"),
  version: mcpVersionSchema,
});

export const analyzeChartSchema = z.object({
  songId: z.coerce.number().int().positive().describe("対象楽曲のsongId（search_songsの結果から取得すること）"),
});

export const recommendPracticeSchema = z.object({
  element: z.enum(SONG_ELEMENTS as [ElementId, ...ElementId[]]).describe("練習したい要素"),
  levels: z
    .array(z.enum(["10", "11", "12"]))
    .min(1)
    .optional()
    .default(["10", "11"])
    .describe("対象の難易度レベル（複合指定可。デフォルトは10と11）"),
  limit: z.coerce.number().int().positive().max(100).default(20).describe("返却する最大件数（デフォルト20件）"),
});

export const myWeaknessSchema = z.object({
  version: mcpVersionSchema,
});

const playSideSchema = z.enum(["1P", "2P"]).describe("プレイサイド（必須）。皿の位置が逆になり、当たり配置も左右の手の説明も変わる。会話からわからなければ、1Pと決めつけず、先にユーザーに確認すること。答えには、どちらのサイドでの結果かを書くこと");

const chartSongIdSchema = analyzeChartSchema.shape.songId;

export const findSongsByOptionSchema = z.object({
  option: z.enum(PLAY_OPTIONS).describe("配置オプション。R乱 = R-RANDOM、乱 = RANDOM、スパ乱・S乱 = S-RANDOM、鏡 = MIRROR"),
  side: playSideSchema,
  levels: z
    .array(z.enum(IIDX_LEVELS))
    .min(1)
    .optional()
    .default([...IIDX_LEVELS])
    .describe("対象の難易度レベル（11・12、複合指定可。デフォルトは両方）"),
  limit: z.coerce.number().int().positive().max(100).default(20).describe("返却する最大件数（デフォルト20件）"),
});

export const playOptionsSchema = z.object({ songId: chartSongIdSchema, side: playSideSchema });

const measureSchema = z.coerce.number().int().min(0);

export const hitPatternsSchema = z.object({
  songId: chartSongIdSchema,
  side: playSideSchema,
  limit: z.coerce.number().int().positive().max(30).default(5).describe("返却する当たり配置の型の数（デフォルト5件）"),
  focusFrom: measureSchema.optional().describe("重視する小節範囲の始まり。難所だけを楽にしたいときに、focusToと一緒に指定する"),
  focusTo: measureSchema.optional().describe("重視する小節範囲の終わり（この小節を含む）"),
});

/** get_chart_notes が 1 回で返す小節数の上限 */
export const CHART_NOTES_MAX_MEASURES = 16;

export const chartNotesSchema = z.object({
  songId: chartSongIdSchema,
  fromMeasure: measureSchema.describe("取得する最初の小節"),
  toMeasure: measureSchema.describe(`取得する最後の小節（この小節を含む）。1回に${CHART_NOTES_MAX_MEASURES}小節まで`),
  pattern: z
    .string()
    .regex(/^(?!.*(.).*\1)[1-7]{7}$/, "1〜7を1回ずつ使った7桁で指定してください")
    .optional()
    .describe("配置（例: 2641753 = 左から順に譜面の2・6・4…の鍵盤が来る）。指定すると、その配置で降ってくる画面上の鍵盤番号にして返す。省略時は正規"),
});

/** show_chart_image が 1 つの範囲に描く小節数の上限 */
export const CHART_IMAGE_MAX_MEASURES = 4;

export const chartImageSchema = z.object({
  songId: chartSongIdSchema,
  side: playSideSchema,
  ranges: z
    .array(
      z.object({
        kind: z.enum(CHART_MARK_KINDS).optional().default("hard").describe("check = 当たりを見分ける所、hard = 難所（譜面ページのリンクでの色分けに使う）"),
        label: z.string().max(12).describe("範囲の見出し（例: 判別箇所、難所）"),
        from: measureSchema,
        to: measureSchema.describe(`最後の小節（この小節を含む）。1つの範囲に${CHART_IMAGE_MAX_MEASURES}小節まで`),
        highlightKeys: z.array(z.coerce.number().int().min(1).max(7)).max(7).optional().default([]).describe("黄色で目立たせる鍵盤（正規での番号）。例: 1+4+7の同時押しなら[1,4,7]"),
      }),
    )
    .min(1)
    .max(3)
    .describe("描く小節範囲（3つまで、左から並ぶ）。判別箇所は、手前の2〜3小節から含めて流れがわかるようにする"),
  patterns: z
    .array(z.object({ label: z.string().max(10).describe("見出し（例: 正規、当たり、外れ）"), pattern: chartNotesSchema.shape.pattern.unwrap() }))
    .min(1)
    .max(3)
    .optional()
    .default([{ label: "正規", pattern: "1234567" }])
    .describe("横に並べて見比べる配置（3つまで。デフォルトは正規だけ）"),
});

export const compareScoresSchema = z.object({
  targets: z
    .array(
      z.object({
        kind: z
          .enum(COMPARE_TARGET_KINDS)
          .describe(
            "比較相手の種類。djName=ゲーム内のDJ NAME（アリーナで当たった相手など）、user=BPIM2のユーザー、arena=アリーナランクの平均、" +
              "rival-avg=フォロー中ライバルの平均、rival-top=フォロー中ライバルのトップ、self-version=過去のバージョンの自分、self-best=自分の歴代ベスト、" +
              "self-best-excl=今のバージョンを除く自分の歴代ベスト、top-ranker=都道府県別の1位、wr=全国トップ、aaa=AAA、max-=MAX-",
          ),
        value: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .optional()
          .describe(
            "djName: DJ NAME / user: userId（search_usersやget_my_followsで取得） / arena: A1〜A5 / self-version: バージョン番号（例: 33） / top-ranker: 都道府県名（例: 東京都。全国は「全国」）。ほかの種類では不要",
          ),
        version: z
          .enum(IIDX_VERSIONS)
          .optional()
          .describe("相手側のバージョン。省略すると自分と同じバージョン（arena・top-rankerは集計がある最新）"),
      }),
    )
    .min(1)
    .max(MAX_ANALYTICS_TARGETS)
    .describe(`比較相手。${MAX_ANALYTICS_TARGETS}件まで同時に比べられる`),
  version: mcpVersionSchema.describe("自分のスコアのバージョン。省略すると最新"),
  order: z
    .enum(COMPARE_ORDERS)
    .default("winning")
    .describe(
      "winning=全員に勝っている度合いが大きい順（相手に刺さる曲）、losing=全員に負けている度合いが大きい順（避けたい曲・伸ばしたい曲）、close=一番手強い相手との差が小さい順（接戦の曲）",
    ),
  metric: z
    .enum(["bpi", "ex"])
    .default("bpi")
    .describe("差の測り方。bpi=BPIの差（曲ごとの差のつきやすさを揃えて比べられる）、ex=EXスコアの差"),
  levels: z.array(z.enum(IIDX_LEVELS)).optional().describe("☆で絞り込む。省略すると☆11と☆12"),
  difficulties: z.array(z.enum(IIDX_DIFFICULTIES)).optional().describe("難易度で絞り込む"),
  search: z.string().max(100).optional().describe("タイトルの部分一致で絞り込む"),
  limit: z.coerce.number().int().positive().max(200).default(20).describe("返す曲数（既定20）"),
});
