import { Film } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useStatsConsent } from "@/hooks/videoAnalysis/useStatsConsent";
import { setStatsConsent } from "@/lib/videoAnalysis/share/consent";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex asChild scrollMt={20} direction="col" gap={4}>
      <DashCard padding="lg" as="section" id="video-analysis-stats">
        <Flex
          direction={{ base: "col", md: "row" }}
          gap={4}
          align={{ md: "start" }}
          justify={{ md: "between" }}
        >
          <Flex direction="col" gap={1}>
            <Flex align="center" gap={2} tone="primary">
              <Box as={Film} h={4} w={4} aria-hidden />
              <Text as="h2" textStyle="strong">
                {t("settings.videoAnalysisStats.title")}
              </Text>
            </Flex>
            <Text as="p" textStyle="lead" tone="muted">
              {t("settings.videoAnalysisStats.desc")}
            </Text>
          </Flex>
          <Flex shrink={0} align="center" gap={2}>
            <Switch
              id="video-analysis-stats-switch"
              checked={consent === true}
              onCheckedChange={setStatsConsent}
            />
            <Box asChild textStyle="lead">
              <Label htmlFor="video-analysis-stats-switch">
                {t("videoAnalysis.stats.agree")}
              </Label>
            </Box>
          </Flex>
        </Flex>
        <Flex
          as="ul"
          listStyle="disc"
          direction="col"
          gap={1}
          padL="lg"
          textStyle="body"
          tone="muted"
        >
          {POINTS.map((p) => (
            <li key={p}>{t(`videoAnalysis.stats.${p}`)}</li>
          ))}
        </Flex>
      </DashCard>
    </Flex>
  );
}
