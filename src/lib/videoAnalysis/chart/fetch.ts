import { createTextageClient, TextageError, type TextageSong } from "@bpim/textage";
import { analysisError } from "@/lib/videoAnalysis/errors";

/** textage は CORS を許可していないので、同じオリジンの中継（next.config.ts の /textage の rewrites）から取る */
const client = createTextageClient({ base: "/textage/" });

/** 取れなかったときは、画面に理由を出せる動画分析のエラーにする */
const asAnalysisError = (e: unknown): never => {
  throw e instanceof TextageError && e.code === "fetch" ? analysisError("textageFetch", e.detail ?? undefined) : e;
};

/** 曲一覧。1 回だけ取る */
export const fetchTitles = () => client.titles().catch(asAnalysisError);

/** 譜面ごとのレベル。1 回だけ取る */
export const fetchLevels = () => client.levels().catch(asAnalysisError);

/** 1 曲の譜面ページ */
export const fetchChartPage = (song: TextageSong): Promise<string> => client.chartPage(song).catch(asAnalysisError);
