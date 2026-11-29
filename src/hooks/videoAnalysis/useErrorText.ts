import { useTranslation } from "@/hooks/common/useTranslation";
import { parseAnalysisError } from "@/lib/videoAnalysis/errors";

/** 動画分析の処理のエラーを、画面の言語の文にする関数（理由ごとの文に、数や名前の補足を添える） */
export function useErrorText(): (message: string) => string {
  const { t, tFormat } = useTranslation();
  return (message: string) => {
    const e = parseAnalysisError(message);
    if (!e) return `${t("videoAnalysis.error.unknown")}（${message}）`;
    if (e.code === "chartNotFound") return tFormat("videoAnalysis.error.chartNotFound", { n: e.detail ?? "?" });
    const text = t(`videoAnalysis.error.${e.code}`);
    return e.detail ? `${text}（${e.detail}）` : text;
  };
}
