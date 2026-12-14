"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/translations";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

const DISMISSED_KEY = "bpim2-locale-modal-dismissed";

const MULTILANG_DESC = [
  { lang: "ja", text: "ご利用の言語をお選びください。" },
  { lang: "en", text: "Please select your language." },
  { lang: "zh", text: "請選擇您偏好的語言。" },
  { lang: "ko", text: "선호하는 언어를 선택해 주세요." },
];

function LocaleDetectionModal() {
  const { t, setLocale } = useTranslation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(DISMISSED_KEY);
    if (dismissed) return;

    const primaryLang = navigator.languages?.[0] ?? navigator.language ?? "ja";
    if (!primaryLang.startsWith("ja")) {
      // navigator・localStorage は SSR で無いため、hydration 後にのみ判定してハイドレーションミスマッチを避ける。
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpen(true);
    }
  }, []);

  const handleSelect = (locale: Locale) => {
    setLocale(locale);
    localStorage.setItem(DISMISSED_KEY, "1");
    setOpen(false);
  };

  const handleDismiss = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setOpen(false);
  };

  const options: { value: Locale; label: string }[] = [
    { value: "ja", label: "日本語" },
    { value: "en", label: "English" },
    { value: "zh-TW", label: "繁體中文" },
    { value: "ko", label: "한국어" },
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) handleDismiss();
      }}
    >
      <DialogContent className="max-w-md border-bpim-border bg-bpim-bg">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-bpim-text">
            Language
          </DialogTitle>
        </DialogHeader>

        <Stack gap="xl">
          <Stack gap="xs">
            {MULTILANG_DESC.map(({ lang, text }) => (
              <Text key={lang} as="p" variant="body">
                {text}
              </Text>
            ))}
          </Stack>

          <Stack gap="md">
            {options.map((opt) => (
              <Button
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                fullWidth={true}
                borderSide={"all"}
                textWeight={"bold"}
                transition={"colors"}
                borderColor={"primary"}
                background={"primary-soft"}
                foreground={"primary"}
                hoverBackground={"primary-muted"}
                variant="ghost"
              >
                {opt.label}
              </Button>
            ))}
          </Stack>

          <Button

            variant="unstyled"
            onClick={handleDismiss}
            textSize="11px"
            foreground="muted"
            hoverForeground="text"
            transition="colors"
            textAlign="center"
          >
            {t("common.close")} / {t("settings.language.desc")}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

export default LocaleDetectionModal;
