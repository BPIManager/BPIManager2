import { SITE_URL } from "@/constants/site/url";
import { type ChartGuide, chartGuidePath } from "@/utils/songs/chartMarks";

/** 当たり配置で並べ、判別箇所と難所を目立たせた BPIM2 の譜面ページ */
export const chartPageUrl = (songId: number, guide: ChartGuide) => `${SITE_URL}${chartGuidePath(songId, guide)}`;

/** songId が楽曲マスタにないときの応答 */
export const songNotFound = (songId: number) => ({
  isError: true,
  content: [{ type: "text" as const, text: `songId ${songId} の楽曲が見つかりません。search_songsで検索してください。` }],
});

export const textResult = (text: string) => ({ content: [{ type: "text" as const, text }] });

/** 当たり譜面の点の読み方。点を返すツールの説明に共通で入れる */
export const GAIN_NOTE =
  `exGainは「平均的なRANDOMの配置と比べたEXスコアの差の見込み」（平均的なプレイヤーでの値）、topPercentは5040通りの配置の中で上位何%か（小さいほど良い）。当たり = 上位10%。` +
  `スコアの出しやすさだけを見ており、ゲージの残しやすさ（クリア）・疲れ・個人の得意不得意は含まない。`;

/** 譜面の形（figures）の読み方 */
export const FIGURES_NOTE =
  `figuresは正規の譜面に繰り返し出る「2つの鍵盤の組が1打ずつ入れ替わる形」（トリル・二重トリル・軸など）。keysは入れ替わる組、exampleは正規でのノーツ列、measuresは出る小節、alternatesWhenは左右の交互押しになる条件（nullの形は、どの配置でも左右に分けられない）、` +
  `whenAlternatingは交互押しになったときに当たりである確率（hitPercent。何も条件がないときは約10%）と平均のexGain、alternatingPercentは各オプションで交互押しになる確率（正規・MIRRORは0か100）。得な順に並ぶ。` +
  `whenAlternatingのexGainがはっきりプラスでhitPercentも高い形だけを、「この形が交互押しになるのが当たり → その確率が高いこのオプション」という説明に使うこと。0前後やマイナスの形は、交互押しになっても当たりではない。` +
  `形だけを見た値なので、譜面全体の評価と食い違うときは全体の評価を優先し、両方を伝えること。`;
