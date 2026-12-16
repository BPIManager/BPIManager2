"use client";

import { useEffect, useState } from "react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Locale } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <ResponsiveSheet
      open={open}
      onOpenChange={(v) => {
        if (!v) handleDismiss();
      }}
      title="Language"
    >
      <Flex direction="col" gap={1}>
        {MULTILANG_DESC.map(({ lang, text }) => (
          <Text as="p" key={lang} fontSize="sm" color="bpim-text">
            {text}
          </Text>
        ))}
      </Flex>

      <Flex direction="col" gap={2}>
        {options.map((opt) => (
          <Box
            asChild
            key={opt.value}
            w="full"
            rounded="lg"
            border
            fontWeight="bold"
            transition="colors"
            borderColor="bpim-primary"
            bg="bpim-primary/10"
            color="bpim-primary"
            _hover={{ bg: "bpim-primary/20" }}
          >
            <Button onClick={() => handleSelect(opt.value)} variant="ghost">
              {opt.label}
            </Button>
          </Box>
        ))}
      </Flex>

      <Box
        as="button"
        onClick={handleDismiss}
        textAlign="center"
        fontSize="xs"
        color="bpim-muted"
        transition="colors"
        _hover={{ color: "bpim-text" }}
      >
        {t("common.close")} / {t("settings.language.desc")}
      </Box>
    </ResponsiveSheet>
  );
}

export default LocaleDetectionModal;
