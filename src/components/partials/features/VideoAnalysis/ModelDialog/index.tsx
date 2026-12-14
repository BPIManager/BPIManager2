import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { DownloadProgress } from "@/types/videoAnalysis/playback";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

type Props = {
  open: boolean;
  /** 取得している間の進み具合。まだ取得を始めていなければ null */
  progress: DownloadProgress | null;
  onAnswer: (ok: boolean | null) => void;
};

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

/** 大きさの分からない応答があるとき（Hugging Face は転送先で Content-Length を返さないことがある）に使う、全体のおおよその大きさ */
const APPROX_BYTES = 60 * 1024 * 1024;

/**
 * 曲名の読み取りに使うモデルを取得してよいか聞き、取得している間は進み具合を出す。
 * 取得が終わると、呼び出し側が閉じる（取得している間は閉じられない）
 */
export default function ModelDialog({ open, progress, onAnswer }: Props) {
  const { t, tFormat } = useTranslation();
  const downloading = progress !== null;
  // 全体が分からなければ、おおよその大きさで進める（終わる前に満ちないよう、少し手前で止める）
  const ratio = !progress
    ? null
    : progress.total
      ? Math.min(1, progress.done / progress.total)
      : Math.min(0.95, progress.done / APPROX_BYTES);
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && !downloading && onAnswer(null)}
    >
      <DialogContent
        className="sm:max-w-md"
        showCloseButton={!downloading}
        onInteractOutside={(e) => downloading && e.preventDefault()}
        onEscapeKeyDown={(e) => downloading && e.preventDefault()}
      >
        <DialogTitle>
          {t(
            downloading
              ? "videoAnalysis.model.downloading"
              : "videoAnalysis.model.title",
          )}
        </DialogTitle>
        <DialogDescription>{t("videoAnalysis.model.desc")}</DialogDescription>
        {downloading ? (
          <Stack role="status" aria-live="polite" gap="md">
            <div
              className="h-2 overflow-hidden rounded-full bg-bpim-surface-2"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={
                ratio !== null ? Math.round(ratio * 100) : undefined
              }
              aria-label={t("videoAnalysis.model.downloading")}
            >
              <div
                className="h-full origin-left bg-bpim-primary transition-transform duration-200 motion-reduce:transition-none"
                style={{ transform: `scaleX(${ratio ?? 0})` }}
              />
            </div>
            <Text as="p" variant="supporting" family="mono" tabular>
              {progress.total
                ? tFormat("videoAnalysis.model.progress", {
                    done: mb(progress.done),
                    total: mb(progress.total),
                  })
                : tFormat("videoAnalysis.model.progressUnknown", {
                    done: mb(progress.done),
                  })}
            </Text>
          </Stack>
        ) : (
          <DialogFooter>
            <Button variant="outline" onClick={() => onAnswer(false)}>
              {t("videoAnalysis.model.cancel")}
            </Button>
            <Button onClick={() => onAnswer(true)}>
              <Download aria-hidden />
              {t("videoAnalysis.model.ok")}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
