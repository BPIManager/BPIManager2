import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { getElementTendency } from "@/lib/elementTendency";
import { myWeaknessSchema } from "@/lib/mcp/schemas";
import type { ElementTendencyResponse } from "@/types/stats/elementTendency";

/** 得意・苦手の応答。苦手 → 判定なし → 得意の順に、同じ判定の中は差の小さい順に並べる */
export function toWeaknessResult({ version, elements }: ElementTendencyResponse) {
  const order = { weak: 0, even: 1, strong: 2 } as const;
  const key = (v: (typeof elements)[number]) => (v.verdict ? order[v.verdict] : 1);
  return {
    version,
    elements: [...elements]
      .sort((a, b) => key(a) - key(b) || (a.bpiGap ?? 0) - (b.bpiGap ?? 0))
      .map((e) => ({
        id: e.element,
        name: ELEMENT_LABELS[e.element],
        verdict: e.verdict,
        bpiGap: e.bpiGap === null ? null : Math.round(e.bpiGap * 100) / 100,
        elementTotalBpi: Math.round(e.totalBpi * 100) / 100,
        rank: e.rank,
        rankTotal: e.total,
        playedCount: e.playedCount,
        songCount: e.songCount,
      })),
  };
}

export function registerGetMyWeakness(server: McpServer, userId: string) {
  server.registerTool(
    "get_my_weakness",
    {
      title: "自分の得意・苦手な要素を取得",
      description:
        `自分の☆12のスコアから、要素（物量・高速乱打・中速乱打・同時押し・皿・縦連・軸・トリル・階段・CN・ズレ・ハネ・ソフラン等）ごとの得意・苦手を返す。` +
        `verdictはweak（苦手）/strong（得意）/even（どちらでもない）/null（その要素の曲のスコアが少なく判定できない）。` +
        `bpiGapはその要素が強い曲の単曲BPIの平均と、☆12全体の平均との差（負なら苦手寄り）。曲ごとのBPIの出やすさ（全プレーヤーの平均）を引いてから比べている。ばらつきより大きいときだけweak/strongになる。` +
        `elementTotalBpiはその要素の曲だけで計算した総合BPI（eBPI）、rank/rankTotalは全ユーザーの中でのeBPIの順位（集計がなければnull）。` +
        `並びは苦手→判定なし→得意の順。苦手な要素の練習曲はrecommend_practiceにidを渡して探すこと。` +
        `相手の傾向は含まないので、対戦相手に投げる曲はcompare_scoresで選ぶこと。`,
      inputSchema: myWeaknessSchema.shape,
    },
    async ({ version }) => {
      const result = toWeaknessResult(await getElementTendency(userId, version));
      if (result.elements.every((e) => e.playedCount === 0)) {
        return { content: [{ type: "text", text: `バージョン${version}の☆12のスコアがないため、得意・苦手を判定できません。` }] };
      }
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
}
