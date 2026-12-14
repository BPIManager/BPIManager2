"use client";

import { Languages } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import SelectControl from "@/components/ui/complex/filter/select-control";
import type { Locale } from "@/lib/i18n/translations";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export default function LanguageSettingsUi() {
  const { t, locale, setLocale } = useTranslation();

  const options: { value: Locale; label: string }[] = [
    { value: "ja", label: t("settings.language.ja") },
    { value: "en", label: t("settings.language.en") },
    { value: "zh-TW", label: t("settings.language.zh-TW") },
    { value: "ko", label: t("settings.language.ko") },
  ];

  return (
    <Stack
      gap="3xl"
      radius="card"
      border="default"
      surface="background"
      padding="3xl"
      marginTop="xl"
      rowAt="md"
      rowAlign="center"
      rowJustify="between"
    >
      <Stack gap="xs">
        <Inline foreground="primary" gap="md" align="center">
          <Languages className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("settings.language.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("settings.language.desc")}
        </Text>
      </Stack>
      <SelectControl
        label={t("settings.language.title")}
        value={locale}
        onValueChange={(v) => setLocale(v as Locale)}
        className="w-48"
        options={options}
      />
    </Stack>
  );
}
