import { useMemo, useState } from "react";
import { Link2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <ResponsiveSheet
      size="lg"
      open={open}
      onOpenChange={onOpenChange}
      title={t("feedback.title")}
      description={
        <>
          <Box
            as="a"
            href={FEEDBACK_FAQ_URL}
            target="_blank"
            rel="noopener noreferrer"
            underline
            underlineOffset={4}
            _hover={{ color: "bpim-text" }}
          >
            {t("feedback.desc")}
          </Box>
        </>
      }
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t("feedback.cancel")}
          </Button>
          <Button type="submit" form="feedback-form" disabled={!canSend}>
            <Send aria-hidden />
            {t(sending ? "feedback.sending" : "feedback.send")}
          </Button>
        </>
      }
    >
      <Flex
        as="form"
        id="feedback-form"
        mx={-1}
        minH={0}
        direction="col"
        gap={4}
        overflowY="auto"
        px={1}
        onSubmit={(e) => {
          e.preventDefault();
          if (canSend) void submit();
        }}
      >
        <Flex direction="col" gap={2}>
          <Text as="p" id="feedback-kind" fontSize="sm" fontWeight="bold">
            {t("feedback.kind")}
          </Text>
          <Flex asChild wrap="wrap" gap={4}>
            <RadioGroup
              aria-labelledby="feedback-kind"
              value={kind}
              onValueChange={(v) => setKind(v as FeedbackKind)}
            >
              {KINDS.map((k) => (
                <Flex
                  asChild
                  key={k}
                  cursor="pointer"
                  align="center"
                  gap={2}
                  fontSize="sm"
                  fontWeight="normal"
                >
                  <Label>
                    <RadioGroupItem value={k} />
                    {t(`feedback.kind.${k}`)}
                  </Label>
                </Flex>
              ))}
            </RadioGroup>
          </Flex>
        </Flex>
        {options.target === undefined && (
          <Flex direction="col" gap={2}>
            <Box asChild fontSize="sm" fontWeight="bold">
              <Label htmlFor="feedback-target">{t("feedback.target")}</Label>
            </Box>
            <Flex gap={2}>
              <Input
                id="feedback-target"
                value={target}
                maxLength={FEEDBACK_LIMITS.target}
                required
                onChange={(e) => setTarget(e.target.value)}
              />
              <Box asChild shrink={0}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTarget(window.location.href)}
                >
                  <Link2 aria-hidden />
                  {t("feedback.currentPage")}
                </Button>
              </Box>
            </Flex>
          </Flex>
        )}
        <Flex direction="col" gap={2}>
          <Box asChild fontSize="sm" fontWeight="bold">
            <Label htmlFor="feedback-detail">{t("feedback.detail")}</Label>
          </Box>
          <Textarea
            id="feedback-detail"
            value={detail}
            maxLength={FEEDBACK_LIMITS.detail}
            required
            rows={5}
            placeholder={t("feedback.detailPlaceholder")}
            onChange={(e) => setDetail(e.target.value)}
          />
        </Flex>
        <Flex direction="col" gap={2}>
          <Box asChild fontSize="sm" fontWeight="bold">
            <Label htmlFor="feedback-contact">{t("feedback.contact")}</Label>
          </Box>
          <Input
            id="feedback-contact"
            value={contact}
            maxLength={FEEDBACK_LIMITS.contact}
            placeholder={t("feedback.contactPlaceholder")}
            onChange={(e) => setContact(e.target.value)}
          />
          <Text as="p" fontSize="xs" color="bpim-muted">
            {t("feedback.contactHint")}
          </Text>
        </Flex>
        <Flex direction="col" gap={2}>
          <Flex
            asChild
            cursor="pointer"
            align="center"
            gap={2}
            fontSize="sm"
            fontWeight="normal"
          >
            <Label>
              <Checkbox
                checked={withLog}
                onCheckedChange={(v) => setWithLog(v === true)}
              />
              {t("feedback.withLog")}
            </Label>
          </Flex>
          {withLog && (
            <Box
              as="details"
              rounded="lg"
              bg="bpim-surface-2"
              px={3}
              py={2}
              fontSize="xs"
            >
              <Box as="summary" cursor="pointer" color="bpim-muted">
                {t("feedback.showLog")}
              </Box>
              <Text
                as="pre"
                mt={2}
                maxH={48}
                overflow="auto"
                fontFamily="mono"
                wordBreak="all"
                whitespace="pre-wrap"
                color="bpim-muted"
              >
                {log}
              </Text>
            </Box>
          )}
        </Flex>
        {error && (
          <Text as="p" fontSize="sm" color="bpim-danger" role="alert">
            {error}
          </Text>
        )}
      </Flex>
    </ResponsiveSheet>
  );
}
