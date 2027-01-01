import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { findIidxIdsByDjName } from "@/lib/arena/djNames";
import { userDiscoveryRepo } from "@/lib/db/aggregates/userProfiles/discovery";
import { searchUsersSchema, MCP_LIST_DEFAULT_LIMIT } from "@/lib/mcp/schemas";

export function registerSearchUsers(server: McpServer, userId: string) {
  server.registerTool(
    "search_users",
    {
      title: "ユーザーを検索",
      description:
        `ユーザー名・IIDX ID・DJ NAME・アリーナクラスでユーザーを検索する（対象は公開プロフィールのユーザーと、自分のフォローを承認した非公開ユーザー）。` +
        `DJ NAMEのわかる相手とスコアを比べるだけなら検索は不要で、compare_scoresにkind=djNameでそのまま渡せる。` +
        `絞り込み可能な項目: query(ユーザー名またはIIDX IDの部分一致。IIDX IDは半角数字8桁), ` +
        `djName(ゲーム内のDJ NAMEの完全一致。公式アリーナのランキングからIIDX IDを引いて探す), ` +
        `arenaClass(アリーナクラスの完全一致), version(バージョン、デフォルト最新)。` +
        `BPIM2のユーザー名はDJ NAMEと違うことが多いので、DJ NAMEらしい名前で探すときや、queryで見つからないときはdjNameで探すこと。` +
        `同じDJ NAMEの人は複数いるので、djNameで見つかった人を本人と決めつけず、userNameとIIDX IDを示してユーザーに確かめること。` +
        `返却件数は既定で${MCP_LIST_DEFAULT_LIMIT}件。limitパラメータで変更可能。`,
      inputSchema: searchUsersSchema.shape,
    },
    async ({ query, djName, arenaClass, version, limit }) => {
      const rows = await userDiscoveryRepo.searchUsers({
        viewerId: userId,
        query,
        iidxIds: djName === undefined ? undefined : await findIidxIdsByDjName(djName),
        arenaClass,
        version,
        limit: limit + 1,
      });
      const truncated = rows.length > limit;
      const items = truncated ? rows.slice(0, limit) : rows;

      if (djName !== undefined && items.length === 0) {
        const filtered = query !== undefined || arenaClass !== undefined;
        return {
          content: [
            {
              type: "text",
              text:
                `DJ NAME「${djName}」に当てはまるユーザーは見つかりませんでした。公式アリーナのランキングに載っていないか、` +
                `BPIM2に登録していない・IIDX IDを設定していない・プロフィールが非公開でフォローを承認されていない、のいずれかです（どれかは判別できません）。` +
                (filtered ? "queryやarenaClassの条件に合わなかった可能性もあるので、djNameだけで検索し直してください。" : ""),
            },
          ],
        };
      }

      const notice = truncated
        ? `該当件数がlimit(${limit})を超えています。先頭${limit}件のみ返却しました。` +
          `より絞り込むには query や arenaClass を指定してください。`
        : `${items.length}件を返却しました。`;

      return {
        content: [
          { type: "text", text: notice },
          { type: "text", text: JSON.stringify(items) },
        ],
      };
    },
  );
}
