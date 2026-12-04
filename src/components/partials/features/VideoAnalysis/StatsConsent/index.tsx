import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useStatsConsent } from "@/hooks/videoAnalysis/useStatsConsent";
import { setStatsConsent } from "@/lib/videoAnalysis/share/consent";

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
    <Dialog open={open} onOpenChange={(v) => !v && onAnswer(null)}>
      <DialogContent className="sm:max-w-lg">
        <DialogTitle>{t("videoAnalysis.stats.title")}</DialogTitle>
        <DialogDescription>{t("videoAnalysis.stats.desc")}</DialogDescription>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-sm">
          {POINTS.map((p) => (
            <li key={p}>{t(`videoAnalysis.stats.${p}`)}</li>
          ))}
        </ul>
        <DialogFooter>
          <Button variant="outline" onClick={() => onAnswer(false)}>
            {t("videoAnalysis.stats.decline")}
          </Button>
          <Button onClick={() => onAnswer(true)}>
            {t("videoAnalysis.stats.agree")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
    <div className="flex flex-col gap-2 text-xs text-bpim-muted">
      <p>{t("videoAnalysis.privacy")}</p>
      <div className="flex shrink-0 items-center gap-2">
        <Switch id="video-analysis-stats-inline" checked={consent === true} onCheckedChange={setStatsConsent} />
        <Label htmlFor="video-analysis-stats-inline" className="text-xs font-normal text-bpim-text">
          {t("videoAnalysis.stats.toggle")}
        </Label>
      </div>
    </div>
  );
}
