import { Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import {
  BG_SPEEDS,
  type BgSettingsStore,
} from "@/hooks/themeBackground/createBgSettingsStore";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

interface Props {
  store: BgSettingsStore;
  descKey: TranslationKey;
}

export default function ThemeBackgroundSettings({ store, descKey }: Props) {
  const { t } = useTranslation();
  const { enabled, speed } = store.useSettings();

  return (
    <Flex direction="col" gap={4} borderT borderColor="bpim-border" padT="xl">
      <Flex direction="col" gap={1}>
        <Flex align="center" gap={2} tone="primary">
          <Box as={Sparkles} h={4} w={4} />
          <Text textStyle="heading">{t("settings.theme.bgAnim.title")}</Text>
        </Flex>
        <Text as="p" textStyle="body" tone="muted">
          {t(descKey)}
        </Text>
      </Flex>

      <Flex
        as="label"
        align="center"
        justify="between"
        gap={4}
        textStyle="lead"
        tone="default"
      >
        {t("settings.theme.bgAnim.enabled")}
        <Switch
          checked={enabled}
          onCheckedChange={(v) => store.setSettings({ enabled: v })}
        />
      </Flex>

      <Flex
        align="center"
        justify="between"
        gap={4}
        opacity={!enabled ? 50 : undefined}
      >
        <Text textStyle="lead" tone="default">
          {t("settings.theme.bgAnim.speed")}
        </Text>
        <Flex gap={2}>
          {BG_SPEEDS.map((s) => (
            <Surface
              padding="sm"
              selected={speed === s}
              interactive
              as="button"
              key={s}
              type="button"
              disabled={!enabled}
              onClick={() => store.setSettings({ speed: s })}
              textStyle="bodyStrong"
              tone={speed === s ? "default" : "muted"}
            >
              {t(`settings.theme.bgAnim.speed.${s}`)}
            </Surface>
          ))}
        </Flex>
      </Flex>
    </Flex>
  );
}
