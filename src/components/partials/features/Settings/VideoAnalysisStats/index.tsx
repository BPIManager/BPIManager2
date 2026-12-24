import { Film } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useStatsConsent } from "@/hooks/videoAnalysis/useStatsConsent";
import { setStatsConsent } from "@/lib/videoAnalysis/share/consent";
import Flex from "@/components/ui/complex/layout/box/flex";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";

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
    <SettingRow
      as="section"
      id="video-analysis-stats"
      icon={Film}
      title={t("settings.videoAnalysisStats.title")}
      description={
        <Flex direction="col" gap={2}>
          {t("settings.videoAnalysisStats.desc")}
          <Flex as="ul" listStyle="disc" direction="col" gap={1} padL="lg">
            {POINTS.map((p) => (
              <li key={p}>{t(`videoAnalysis.stats.${p}`)}</li>
            ))}
          </Flex>
        </Flex>
      }
    >
      <Switch
        checked={consent === true}
        onCheckedChange={setStatsConsent}
        aria-label={t("videoAnalysis.stats.agree")}
      />
    </SettingRow>
  );
}
