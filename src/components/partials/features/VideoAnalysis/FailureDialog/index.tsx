import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFeedback } from "@/contexts/feedback/FeedbackContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useErrorText } from "@/hooks/videoAnalysis/useErrorText";
import type { PlaybackState } from "@/types/videoAnalysis/playback";
import Text from "@/components/ui/complex/typography/text";

type Props = {
  /** 失敗の理由と動画の名前。null なら閉じている */
  failure: PlaybackState["failure"];
  onClose: () => void;
};

/** 動画を読む途中で失敗して最初の画面に戻ったとき、その理由を出す */
export default function FailureDialog({ failure, onClose }: Props) {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const feedback = useFeedback();
  // 送信欄はこのモーダルの上には重ねず、閉じてから開く
  const report = () => {
    if (!failure) return;
    feedback.open({
      kind: "bug",
      target: `動画分析 ${window.location.href} (${failure.fileName})`,
      context: `analysis error: ${failure.message}`,
    });
    onClose();
  };
  return (
    <Dialog open={failure !== null} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogTitle>{t("videoAnalysis.failure.title")}</DialogTitle>
        <DialogDescription className="text-bpim-text">
          {failure && errorText(failure.message)}
        </DialogDescription>
        {failure && (
          <Text wrap="break-all" as="p" variant="supporting">
            {failure.fileName}
          </Text>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={report}>
            <Mail aria-hidden />
            {t("videoAnalysis.reportIssue")}
          </Button>
          <Button onClick={onClose}>{t("videoAnalysis.failure.close")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
