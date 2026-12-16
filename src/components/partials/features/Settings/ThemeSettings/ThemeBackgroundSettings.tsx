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

interface Props {
  store: BgSettingsStore;
  descKey: TranslationKey;
}

export default function ThemeBackgroundSettings({ store, descKey }: Props) {
  const { t } = useTranslation();
  const { enabled, speed } = store.useSettings();

  return (
    <Flex direction="col" gap={4} borderT borderColor="bpim-border" pt={6}>
      <Flex direction="col" gap={1}>
        <Flex align="center" gap={2} color="bpim-primary">
          <Box as={Sparkles} h={4} w={4} />
          <Text fontSize="sm" fontWeight="bold">
            {t("settings.theme.bgAnim.title")}
          </Text>
        </Flex>
        <Text as="p" fontSize="xs" color="bpim-muted">
          {t(descKey)}
        </Text>
      </Flex>

      <Flex
        as="label"
        align="center"
        justify="between"
        gap={4}
        fontSize="sm"
        color="bpim-text"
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
        <Text fontSize="sm" color="bpim-text">
          {t("settings.theme.bgAnim.speed")}
        </Text>
        <Flex gap={2}>
          {BG_SPEEDS.map((s) => (
            <Box
              as="button"
              key={s}
              type="button"
              disabled={!enabled}
              onClick={() => store.setSettings({ speed: s })}
              rounded="lg"
              border={2}
              px={3}
              py={1.5}
              fontSize="xs"
              fontWeight="bold"
              transition="colors"
              duration={200}
              borderColor={speed === s ? "bpim-primary" : "bpim-border"}
              bg="bpim-surface"
              color={speed === s ? "bpim-text" : "bpim-muted"}
              shadow={speed === s ? "[0_0_0_3px]" : undefined}
              shadowColor={speed === s ? "bpim-primary/20" : undefined}
              _hover={{
                borderColor: speed === s ? undefined : "bpim-primary/50",
              }}
            >
              {t(`settings.theme.bgAnim.speed.${s}`)}
            </Box>
          ))}
        </Flex>
      </Flex>
    </Flex>
  );
}
