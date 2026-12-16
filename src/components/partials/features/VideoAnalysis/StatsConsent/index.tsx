import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useStatsConsent } from "@/hooks/videoAnalysis/useStatsConsent";
import { setStatsConsent } from "@/lib/videoAnalysis/share/consent";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

/** 何を送るか・送らないか（モーダルに並べる項目） */
const POINTS = ["what", "why", "not", "where", "local"] as const;

type DialogProps = { open: boolean; onAnswer: (agree: boolean | null) => void };

/**
 * 統計への協力（元の動画と解析結果を送ってよいか）を聞くモーダル。
 * 何を送り、何を送らないかを並べ、協力する・しないを選んでもらう（閉じただけなら null）
 */
export function StatsConsentDialog({ open, onAnswer }: DialogProps) {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={(v) => !v && onAnswer(null)}
      title={t("videoAnalysis.stats.title")}
      description={t("videoAnalysis.stats.desc")}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => onAnswer(false)}>
            {t("videoAnalysis.stats.decline")}
          </Button>
          <Button onClick={() => onAnswer(true)}>
            {t("videoAnalysis.stats.agree")}
          </Button>
        </>
      }
    >
      <Flex
        as="ul"
        listStyle="disc"
        direction="col"
        gap={2}
        pl={5}
        fontSize="sm"
      >
        {POINTS.map((p) => (
          <li key={p}>{t(`videoAnalysis.stats.${p}`)}</li>
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}

/**
 * 処理の場所と、統計への協力の切り替え。
 * 設定の画面はログインしないと開けないので、ログインせずに使う人もここで選び直せるようにする
 */
export default function PrivacyNote() {
  const { t } = useTranslation();
  const consent = useStatsConsent();
  return (
    <Flex direction="col" gap={2} fontSize="xs" color="bpim-muted">
      <p>{t("videoAnalysis.privacy")}</p>
      <Flex shrink={0} align="center" gap={2}>
        <Switch
          id="video-analysis-stats-inline"
          checked={consent === true}
          onCheckedChange={setStatsConsent}
        />
        <Box asChild fontSize="xs" fontWeight="normal" color="bpim-text">
          <Label htmlFor="video-analysis-stats-inline">
            {t("videoAnalysis.stats.toggle")}
          </Label>
        </Box>
      </Flex>
    </Flex>
  );
}
