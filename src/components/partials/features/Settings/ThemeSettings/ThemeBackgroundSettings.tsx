import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import {
  BG_SPEEDS,
  type BgSettingsStore,
} from "@/hooks/themeBackground/createBgSettingsStore";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

interface Props {
  store: BgSettingsStore;
  descKey: TranslationKey;
}

export default function ThemeBackgroundSettings({ store, descKey }: Props) {
  const { t } = useTranslation();
  const { enabled, speed } = store.useSettings();

  return (
    <Stack borderSide="top" paddingTop="3xl" gap="xl" border="default">
      <Stack gap="xs">
        <Inline foreground="primary" gap="md" align="center">
          <Sparkles className="h-4 w-4" />
          <Text variant="inherit" size="sm" weight="bold">
            {t("settings.theme.bgAnim.title")}
          </Text>
        </Inline>
        <Text as="p" variant="supporting">
          {t(descKey)}
        </Text>
      </Stack>

      <Inline
        asChild
        gap="xl"
        align="center"
        justify="between"
        textSize="sm"
        foreground="text"
      >
        <Text as="label" variant="inherit">
          {t("settings.theme.bgAnim.enabled")}
          <Switch
            checked={enabled}
            onCheckedChange={(v) => store.setSettings({ enabled: v })}
          />
        </Text>
      </Inline>

      <div
        className={cn(
          "flex items-center justify-between gap-4",
          !enabled && "opacity-50",
        )}
      >
        <Text variant="body">{t("settings.theme.bgAnim.speed")}</Text>
        <Inline gap="md" align="stretch">
          {BG_SPEEDS.map((s) => (
            <Button
              variant="unstyled"
              key={s}
              type="button"
              disabled={!enabled}
              onClick={() => store.setSettings({ speed: s })}
              className={cn(
                "",
                speed === s ? "shadow-[0_0_0_3px] shadow-bpim-primary/20" : "",
              )}
              radius={"lg"}
              borderWidth={2}
              paddingX={"lg"}
              paddingY={"sm"}
              textSize={"xs"}
              textWeight={"bold"}
              transition={"colors"}
              transitionDuration={"normal"}
              borderColor={
                !(speed === s) ? "default" : speed === s ? "primary" : undefined
              }
              surface={
                !(speed === s) ? "base" : speed === s ? "base" : undefined
              }
              foreground={
                !(speed === s) ? "muted" : speed === s ? "text" : undefined
              }
              hoverBorderColor={!(speed === s) ? "primary-muted" : undefined}
            >
              {t(`settings.theme.bgAnim.speed.${s}`)}
            </Button>
          ))}
        </Inline>
      </div>
    </Stack>
  );
}
