import { useMemo, useState } from "react";
import { Link2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  FEEDBACK_FAQ_URL,
  FEEDBACK_LIMITS,
} from "@/constants/site/feedbackForm";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { feedbackLogText } from "@/lib/feedback/log";
import { sendFeedback } from "@/services/swr/feedback";
import type { FeedbackKind, FeedbackOpenOptions } from "@/types/feedback";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: FeedbackOpenOptions;
};

const KINDS: FeedbackKind[] = ["bug", "request", "question"];

/**
 * 不具合・要望を BPIM2 の中から送るモーダル。
 * 呼び出し側が対象（ページ・機能）を渡したときは、その欄は出さずに渡された値で送る
 */
export default function FeedbackDialog({ open, onOpenChange, options }: Props) {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const [kind, setKind] = useState<FeedbackKind>(options.kind ?? "bug");
  const [target, setTarget] = useState(options.target ?? "");
  const [detail, setDetail] = useState("");
  const [contact, setContact] = useState(() => fbUser?.email ?? "");
  const [withLog, setWithLog] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 開いた時点のログ（送る内容として見せる）
  const log = useMemo(
    () =>
      typeof window === "undefined" ? "" : feedbackLogText(options.context),
    [options.context],
  );

  const canSend =
    !sending && detail.trim().length > 0 && target.trim().length > 0;

  const submit = async () => {
    setSending(true);
    setError(null);
    try {
      await sendFeedback(
        {
          kind,
          target,
          detail,
          contact,
          log: withLog ? log.slice(0, FEEDBACK_LIMITS.log) : "",
        },
        fbUser,
      );
      toast.success(t("feedback.sent"));
      onOpenChange(false);
    } catch (e) {
      setError(
        t(
          e instanceof Error && e.message === "rateLimited"
            ? "feedback.error.rateLimited"
            : "feedback.error.failed",
        ),
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("feedback.title")}</DialogTitle>
          <DialogDescription>
            <a
              href={FEEDBACK_FAQ_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-bpim-text"
            >
              {t("feedback.desc")}
            </a>
          </DialogDescription>
        </DialogHeader>
        <form
          id="feedback-form"
          className="-mx-1 flex min-h-0 flex-col gap-4 overflow-y-auto px-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSend) void submit();
          }}
        >
          <div className="flex flex-col gap-2">
            <p id="feedback-kind" className="text-sm font-bold">
              {t("feedback.kind")}
            </p>
            <RadioGroup
              aria-labelledby="feedback-kind"
              value={kind}
              onValueChange={(v) => setKind(v as FeedbackKind)}
              className="flex flex-wrap gap-4"
            >
              {KINDS.map((k) => (
                <Label
                  key={k}
                  className="flex cursor-pointer items-center gap-2 text-sm font-normal"
                >
                  <RadioGroupItem value={k} />
                  {t(`feedback.kind.${k}`)}
                </Label>
              ))}
            </RadioGroup>
          </div>
          {options.target === undefined && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="feedback-target" className="text-sm font-bold">
                {t("feedback.target")}
              </Label>
              <div className="flex gap-2">
                <Input
                  id="feedback-target"
                  value={target}
                  maxLength={FEEDBACK_LIMITS.target}
                  required
                  onChange={(e) => setTarget(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => setTarget(window.location.href)}
                >
                  <Link2 aria-hidden />
                  {t("feedback.currentPage")}
                </Button>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="feedback-detail" className="text-sm font-bold">
              {t("feedback.detail")}
            </Label>
            <Textarea
              id="feedback-detail"
              value={detail}
              maxLength={FEEDBACK_LIMITS.detail}
              required
              rows={5}
              placeholder={t("feedback.detailPlaceholder")}
              onChange={(e) => setDetail(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="feedback-contact" className="text-sm font-bold">
              {t("feedback.contact")}
            </Label>
            <Input
              id="feedback-contact"
              value={contact}
              maxLength={FEEDBACK_LIMITS.contact}
              placeholder={t("feedback.contactPlaceholder")}
              onChange={(e) => setContact(e.target.value)}
            />
            <p className="text-xs text-bpim-muted">
              {t("feedback.contactHint")}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="flex cursor-pointer items-center gap-2 text-sm font-normal">
              <Checkbox
                checked={withLog}
                onCheckedChange={(v) => setWithLog(v === true)}
              />
              {t("feedback.withLog")}
            </Label>
            {withLog && (
              <details className="rounded-lg bg-bpim-surface-2 px-3 py-2 text-xs">
                <summary className="cursor-pointer text-bpim-muted">
                  {t("feedback.showLog")}
                </summary>
                <pre className="mt-2 max-h-48 overflow-auto font-mono break-all whitespace-pre-wrap text-bpim-muted">
                  {log}
                </pre>
              </details>
            )}
          </div>
          {error && (
            <p className="text-sm text-bpim-danger" role="alert">
              {error}
            </p>
          )}
        </form>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("feedback.cancel")}
          </Button>
          <Button type="submit" form="feedback-form" disabled={!canSend}>
            <Send aria-hidden />
            {t(sending ? "feedback.sending" : "feedback.send")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
