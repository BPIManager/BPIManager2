import { Film } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useStatsConsent } from "@/hooks/videoAnalysis/useStatsConsent";
import { setStatsConsent } from "@/lib/videoAnalysis/share/consent";
import DashCard from "@/components/ui/complex/dash-card";

/** 何を送り、何を送らないか */
const POINTS = ["what", "why", "not", "where"] as const;

/**
 * 動画分析の統計への協力（元の動画と解析結果を送るか）。この端末のブラウザにだけ保存する設定
 */
export default function VideoAnalysisStatsUi() {
  const { t } = useTranslation();
  const consent = useStatsConsent();
  // id は、動画分析の画面の「設定で変更」から、この欄へ飛ぶのに使う
  return (
    <DashCard as="section" id="video-analysis-stats" className="flex scroll-mt-20 flex-col gap-4 p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-bpim-primary">
            <Film className="h-4 w-4" aria-hidden />
            <h2 className="font-bold">{t("settings.videoAnalysisStats.title")}</h2>
          </div>
          <p className="text-sm text-bpim-muted">{t("settings.videoAnalysisStats.desc")}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Switch id="video-analysis-stats-switch" checked={consent === true} onCheckedChange={setStatsConsent} />
          <Label htmlFor="video-analysis-stats-switch" className="text-sm">
            {t("videoAnalysis.stats.agree")}
          </Label>
        </div>
      </div>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-xs text-bpim-muted">
        {POINTS.map((p) => (
          <li key={p}>{t(`videoAnalysis.stats.${p}`)}</li>
        ))}
      </ul>
    </DashCard>
  );
}
