import { Film } from "lucide-react";
import Text from "@/components/ui/complex/typography/text";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useStatsConsent } from "@/hooks/videoAnalysis/useStatsConsent";
import { setStatsConsent } from "@/lib/videoAnalysis/share/consent";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="xl">
      <section
        id="video-analysis-stats"
        className="mt-4 scroll-mt-20 rounded-xl border border-bpim-border bg-bpim-bg p-6"
      >
        <Stack gap="xl" rowAt="md" rowAlign="start" rowJustify="between">
          <Stack gap="xs">
            <Inline foreground="primary" gap="md" align="center">
              <Film className="h-4 w-4" aria-hidden />
              <Text variant="inherit" as="h2" weight="bold">
                {t("settings.videoAnalysisStats.title")}
              </Text>
            </Inline>
            <Text as="p" variant="muted">
              {t("settings.videoAnalysisStats.desc")}
            </Text>
          </Stack>
          <Inline gap="md" align="center" noShrink>
            <Switch
              id="video-analysis-stats-switch"
              checked={consent === true}
              onCheckedChange={setStatsConsent}
            />
            <Text as="label" htmlFor="video-analysis-stats-switch" size="sm">
              {t("videoAnalysis.stats.agree")}
            </Text>
          </Inline>
        </Stack>
        <Stack asChild gap="xs">
          <ul className="list-disc pl-5 text-xs text-bpim-muted">
            {POINTS.map((p) => (
              <li key={p}>{t(`videoAnalysis.stats.${p}`)}</li>
            ))}
          </ul>
        </Stack>
      </section>
    </Stack>
  );
}
