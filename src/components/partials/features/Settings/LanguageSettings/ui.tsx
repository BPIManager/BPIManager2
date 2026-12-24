"use client";

import { Languages } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Locale } from "@/lib/i18n/translations";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";

export default function LanguageSettingsUi() {
  const { t, locale, setLocale } = useTranslation();

  const options: { value: Locale; label: string }[] = [
    { value: "ja", label: t("settings.language.ja") },
    { value: "en", label: t("settings.language.en") },
    { value: "zh-TW", label: t("settings.language.zh-TW") },
    { value: "ko", label: t("settings.language.ko") },
  ];

  return (
    <SettingRow
      icon={Languages}
      title={t("settings.language.title")}
      description={t("settings.language.desc")}
    >
      <Select value={locale} onValueChange={(v) => setLocale(v as Locale)}>
        <Box asChild w={32} shrink={0}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SettingRow>
  );
}
