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
import Text from "@/components/ui/complex/typography/text";
import { CodeBlock } from "@/components/ui/complex/typography/code-block";
import { Disclosure } from "@/components/ui/complex/dialog/disclosure";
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
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
      <DialogContent layout="stack" size="xl" maxHeight="viewport">
        <DialogHeader>
          <DialogTitle>{t("feedback.title")}</DialogTitle>
          <DialogDescription>
            <Text
              as="a"
              variant="inline-link"
              href={FEEDBACK_FAQ_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("feedback.desc")}
            </Text>
          </DialogDescription>
        </DialogHeader>
        <Stack
          as="form"
          gap="xl"
          scrollable
          bleedX="xs"
          id="feedback-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSend) void submit();
          }}
        >
          <Stack gap="md">
            <Text id="feedback-kind" as="p" variant="strong">
              {t("feedback.kind")}
            </Text>
            <RadioGroup
              aria-labelledby="feedback-kind"
              value={kind}
              onValueChange={(v) => setKind(v as FeedbackKind)}
              layout="inline"
              gap="xl"
              wrap
              align="stretch"
            >
              {KINDS.map((k) => (
                <Text as="label" variant="choice-label" key={k}>
                  <RadioGroupItem value={k} />
                  {t(`feedback.kind.${k}`)}
                </Text>
              ))}
            </RadioGroup>
          </Stack>
          {options.target === undefined && (
            <Stack gap="md">
              <Text as="label" htmlFor="feedback-target" variant="strong">
                {t("feedback.target")}
              </Text>
              <Inline align="stretch" gap="md">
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
                  onClick={() => setTarget(window.location.href)}
                >
                  <Link2 aria-hidden />
                  {t("feedback.currentPage")}
                </Button>
              </Inline>
            </Stack>
          )}
          <Stack gap="md">
            <Text as="label" htmlFor="feedback-detail" variant="strong">
              {t("feedback.detail")}
            </Text>
            <Textarea
              id="feedback-detail"
              value={detail}
              maxLength={FEEDBACK_LIMITS.detail}
              required
              rows={5}
              placeholder={t("feedback.detailPlaceholder")}
              onChange={(e) => setDetail(e.target.value)}
            />
          </Stack>
          <Stack gap="md">
            <Text as="label" htmlFor="feedback-contact" variant="strong">
              {t("feedback.contact")}
            </Text>
            <Input
              id="feedback-contact"
              value={contact}
              maxLength={FEEDBACK_LIMITS.contact}
              placeholder={t("feedback.contactPlaceholder")}
              onChange={(e) => setContact(e.target.value)}
            />
            <Text as="p" variant="supporting">
              {t("feedback.contactHint")}
            </Text>
          </Stack>
          <Stack gap="md">
            <Text as="label" variant="choice-label">
              <Checkbox
                checked={withLog}
                onCheckedChange={(v) => setWithLog(v === true)}
              />
              {t("feedback.withLog")}
            </Text>
            {withLog && (
              <Disclosure title={t("feedback.showLog")} variant="surface">
                <CodeBlock variant="feedback">{log}</CodeBlock>
              </Disclosure>
            )}
          </Stack>
          {error && (
            <Text as="p" variant="field-error" role="alert">
              {error}
            </Text>
          )}
        </Stack>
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
