import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { hitPatternsSchema } from "@/lib/mcp/schemas";
import { loadSongChart } from "@/lib/tickets/chartSource";
import { buildHitGuide, buildHitGuideFromScores } from "@/lib/tickets/hitGuide";
import { chartPageUrl, FIGURES_NOTE, GAIN_NOTE, songNotFound, textResult } from "./_chart";

export function registerGetHitPatterns(server: McpServer) {
  server.registerTool(
    "get_hit_patterns",
    {
      title: "RANDOMの当たり配置と見分け方を取得",
      description:
        `1譜面について、RANDOMの当たり配置の上位と、当たりの見分け方の材料を返す。鍵盤の番号はすべて正規の譜面での番号（「2が左手」= 正規で2番に来るノーツが左手側に降ってくる）。` +
        `${FIGURES_NOTE}` +
        `hitShapesは当たり配置の型: leftHand・rightHandは左右の手に来る鍵盤、outerKeysは皿と反対の端の2鍵に来る鍵盤、exampleは配置の例（それぞれの手の中で入れ替えても、outerKeysが端の2鍵にある限り評価は同じ）。` +
        `worstShapeは一番悪い外れの型。` +
        `cluesは条件1つごとの効き方、ladderは条件を1つずつ足した緩い→厳しいの順の見分け方（どこで妥協するかの目安）。chancePercentはRANDOMでその条件を満たす確率、hitPercentは満たしたときに当たりである確率で、何も条件がないときはbaseHitPercent。` +
        `oneHandChordsは「序盤のこの同時押しが片手にまとまって降ってくれば当たりの見込みが上がる」という判別箇所（onOneHandはどちらかの手にまとまったとき、onLeftHand・onRightHandは手ごとの値。手によって差が大きいので、良いほうの手を必ず伝えること）。1か所見るだけで判断できるので、見分け方としてまずこれを案内する。` +
        `landmarksは見分けるのに使う鍵盤が譜面の頭から見て最初に読み取れる小節（notesは正規のノーツ列。「7→5→1+3」の+は同時押し）。` +
        `decisiveMeasuresは当たりと平均的な配置の差がつく小節（同じノーツ列の小節はまとめてある）と、そこで効く鍵盤の組。avoidOuterKeysは皿と反対の端の2鍵に来ると損な組と、いちばん影響する小節。reasonsは当たりが良い理由の内訳。` +
        `spread.flatがtrueの譜面は配置による差がほとんどないので、そう伝えること。` +
        `${GAIN_NOTE}手の分担は皿側の手が3鍵・反対の手が4鍵で固定（3:5半固定などは含まない）。BPM115以下の16分や8分は、同じ手が続いても負担に数えない。` +
        `答えるときは、正規のどの形が当たりだとどう押せるようになるか、どの鍵盤がどちらの手に来れば当たりか、何小節目のどの音で見分けるか、どこまで妥協できるかを、返ってきた数字と小節だけを根拠にまとめること。` +
        `鍵盤の役割（メインの連打、サブなど）を説明するときは、get_chart_notesで実際のノーツを確かめること。` +
        `見分け方を案内するときは、show_chart_imageで、判別箇所までの流れと難所を1枚に並べて見せるとよい。` +
        `chartUrlは、BPIM2の譜面ページを一番良い当たり配置で開き、marks（check = 判別箇所、hard = 難所、keysは見るべき鍵盤）を枠と色で目立たせたリンク。sideのサイドで開く（ユーザーがページでサイドを選んだことがあれば、そちらに合わせて左右を入れ替えて表示する）。答えには必ずこのリンクを付けること。` +
        `加速地帯や発狂など特定の所を楽にしたいと言われたら、focusFrom・focusToで小節範囲を指定する（focusを付けるとexGainは重み付きの値になり、EXスコアの差としては読めない）。`,
      inputSchema: hitPatternsSchema.shape,
    },
    async ({ songId, side, limit, focusFrom, focusTo }) => {
      if ((focusFrom === undefined) !== (focusTo === undefined) || (focusFrom ?? 0) > (focusTo ?? 0)) {
        return { isError: true, ...textResult("focusFromとfocusToは両方を、focusFrom ≦ focusToになるように指定してください。") };
      }
      const song = await songMasterRepo.getSongById(songId);
      if (!song) return songNotFound(songId);
      const focus = focusFrom !== undefined && focusTo !== undefined ? { from: focusFrom, to: focusTo } : undefined;
      const head = { songId, title: song.title, difficulty: song.difficulty, difficultyLevel: song.difficultyLevel, bpm: song.bpm, side };

      const chart = await loadSongChart(song);
      if (chart) {
        if (focus && !chart.notes.some((n) => n.measure >= focus.from && n.measure <= focus.to)) {
          return { isError: true, ...textResult("指定した小節範囲にノーツがありません。focusFrom・focusToを見直してください。") };
        }
        const { bestPattern, marks, ...guide } = buildHitGuide(chart, { side, limit, focus });
        return textResult(JSON.stringify({ ...head, focus: focus ?? null, chartUrl: chartPageUrl(songId, { pattern: bestPattern, side, marks }), marks, ...guide }));
      }

      if (focus) return { isError: true, ...textResult("この譜面は譜面データを読み込めないため、小節範囲を重視した計算はできません。focusFrom・focusToを外してください。") };
      const guide = buildHitGuideFromScores(await songPatternsRepo.getPatternScores(songId), { side, limit });
      if (!guide) return textResult(`${song.title} (${song.difficulty}) の当たり配置のデータはまだありません。`);
      const { bestPattern, ...rest } = guide;
      return textResult(JSON.stringify({ ...head, note: "譜面データを読み込めなかったため、小節ごとの根拠と判別できる小節はありません。推測で補わないこと。", chartUrl: chartPageUrl(songId, { pattern: bestPattern, side, marks: [] }), marks: [], ...rest }));
    },
  );
}
