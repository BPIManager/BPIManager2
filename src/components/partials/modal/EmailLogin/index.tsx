"use client";

import { useState, type FormEvent } from "react";
import { Check, Mail } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Turnstile from "@/components/partials/common/Turnstile";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  requestEmailLink,
  requestMagicLink,
} from "@/services/swr/auth/linkedAccounts";
import { isValidEmail, normalizeEmail } from "@/utils/common/email";
import type { TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/**
 * login: 未ログインでのマジックリンク送信（サインイン兼新規登録）
 * link: ログイン中のユーザーへメールアドレスを追加
 * change: 既に連携済みのメールアドレスを変更
 */
export type EmailModalMode = "login" | "link" | "change";

/** 送信したアドレスを、リンクを開いた完了ページで使えるよう保存する（同一端末の場合のみ） */
export const PENDING_EMAIL_STORAGE_KEY = "bpim.emailLink.pending";

const TITLE_KEYS = {
  login: "email.modal.title.login",
  link: "email.modal.title.link",
  change: "email.modal.title.change",
} as const satisfies Record<EmailModalMode, TranslationKey>;

const DESC_KEYS = {
  login: "email.modal.desc.login",
  link: "email.modal.desc.link",
  change: "email.modal.desc.change",
} as const satisfies Record<EmailModalMode, TranslationKey>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: EmailModalMode;
}

/**
 * メールアドレスを入力して確認リンクを送るモーダル。Turnstile の検証を通したリクエストのみ送信される。
 */
export default function EmailLoginModal({ open, onOpenChange, mode }: Props) {
  const { t } = useTranslation();
  const { fbUser } = useUser();

  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  // Turnstile のトークンは使い捨てのため、送信のたびにウィジェットを作り直す
  const [widgetKey, setWidgetKey] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setEmail("");
    setTurnstileToken("");
    setWidgetKey((k) => k + 1);
    setStatus("idle");
    setErrorMessage(null);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm();
    onOpenChange(next);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isValidEmail(email)) {
      setErrorMessage(t("email.modal.invalid"));
      return;
    }
    if (!turnstileToken) {
      setErrorMessage(t("email.modal.captchaRequired"));
      return;
    }

    const normalized = normalizeEmail(email);
    setStatus("sending");
    try {
      if (mode === "login") {
        await requestMagicLink({ email: normalized, turnstileToken });
      } else {
        if (!fbUser) throw new Error("Not signed in");
        await requestEmailLink(fbUser, { email: normalized, turnstileToken });
      }
      try {
        localStorage.setItem(PENDING_EMAIL_STORAGE_KEY, normalized);
      } catch {
        // 保存できない環境（プライベートモード等）では完了ページで入力し直してもらう
      }
      setStatus("sent");
    } catch (error: unknown) {
      // API からの業務エラー（重複・送信上限など）は理由を表示する。想定外の失敗は汎用文言にする
      const apiStatus = (error as { status?: number }).status;
      setErrorMessage(
        apiStatus && apiStatus < 500 && error instanceof Error
          ? error.message
          : t("email.modal.error"),
      );
      setTurnstileToken("");
      setWidgetKey((k) => k + 1);
      setStatus("idle");
    }
  };

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={handleOpenChange}
      icon={<Box as={Mail} h={5} w={5} color="bpim-muted" />}
      title={t(TITLE_KEYS[mode])}
      description={t(DESC_KEYS[mode])}
    >
      {status === "sent" ? (
        <Flex
          direction="col"
          align="center"
          gap={3}
          px={6}
          py={8}
          textAlign="center"
        >
          <Box as={Check} h={8} w={8} color="bpim-success" />
          <Text as="p" fontSize="sm" fontWeight="bold" color="bpim-text">
            {t("email.modal.sentTitle")}
          </Text>
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t("email.modal.sentBody")}
          </Text>
          <Box asChild mt={2} h={10} rounded="xl">
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              OK
            </Button>
          </Box>
        </Flex>
      ) : (
        <Flex
          as="form"
          onSubmit={handleSubmit}
          direction="col"
          gap={5}
          px={6}
          py={6}
        >
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t(DESC_KEYS[mode])}
          </Text>

          <Flex direction="col" gap={2}>
            <Text
              as="label"
              htmlFor="email-login-input"
              fontSize="xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("email.modal.label")}
            </Text>
            <Box
              asChild
              h={10}
              bg="bpim-surface-2/60"
              borderColor="bpim-border"
              _focusVisible={{ ringColor: "blue-500" }}
            >
              <Input
                id="email-login-input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Box>
          </Flex>

          <Turnstile key={widgetKey} onVerify={setTurnstileToken} />

          {errorMessage && (
            <Box
              role="alert"
              rounded="lg"
              border
              borderColor="bpim-danger/30"
              bg="bpim-danger/8"
              px={4}
              py={3}
              fontSize="xs"
              fontWeight="bold"
              color="bpim-danger"
            >
              {errorMessage}
            </Box>
          )}

          <Box asChild h={11} rounded="xl" fontWeight="bold">
            <Button type="submit" disabled={status === "sending"}>
              {status === "sending"
                ? t("email.modal.sending")
                : t("email.modal.submit")}
            </Button>
          </Box>
        </Flex>
      )}
    </ResponsiveSheet>
  );
}
