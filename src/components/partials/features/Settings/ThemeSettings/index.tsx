"use client";

import { useEffect, useState } from "react";
import { THEMES, applyTheme, getStoredTheme } from "@/hooks/common/useTheme";
import { FONTS, applyFont, getStoredFont } from "@/hooks/common/useFont";
import { Check, Palette, Type } from "lucide-react";
import { ThemeId } from "@/types/ui/theme";
import { FontId } from "@/types/ui/font";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import ThemeBackgroundSettings from "./ThemeBackgroundSettings";
import { v34BgStore } from "@/hooks/v34/useV34Background";
import { v20BgStore } from "@/hooks/v20/useV20Background";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const GAMING_THEME_IDS: ThemeId[] = [
  "dark-abyss",
  "dark-midnight",
  "dark-forest",
  "dark-ember",
  "dark-onsen",
];

// 表示順（元ネタのバージョンが若い順）
const HOMAGE_THEME_IDS: ThemeId[] = ["light-v20", "dark-v34"];

export default function ThemeSettingsUi() {
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState<ThemeId>("dark-blue");
  const [currentFont, setCurrentFont] = useState<FontId>("default");
  const { t } = useTranslation();

  useEffect(() => {
    // localStorage は SSR で無いため、hydration 後にのみ読み込んでハイドレーションミスマッチを避ける。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrent(getStoredTheme());
    setCurrentFont(getStoredFont());
  }, []);

  const handleSelect = (id: ThemeId) => {
    setCurrent(id);
    applyTheme(id);
  };

  const handleFontSelect = (id: FontId) => {
    setCurrentFont(id);
    applyFont(id);
  };

  const currentTheme = THEMES.find((t) => t.id === current);
  const currentFontLabel = FONTS.find((f) => f.id === currentFont)?.label;

  const darkStandard = THEMES.filter(
    (t) =>
      t.mode === "dark" &&
      !GAMING_THEME_IDS.includes(t.id) &&
      !HOMAGE_THEME_IDS.includes(t.id),
  );
  const darkVivid = THEMES.filter((t) => GAMING_THEME_IDS.includes(t.id));
  const homageThemes = HOMAGE_THEME_IDS.flatMap((id) =>
    THEMES.filter((t) => t.id === id),
  );
  const lightThemes = THEMES.filter(
    (t) => t.mode === "light" && !HOMAGE_THEME_IDS.includes(t.id),
  );

  return (
    <>
      <SettingRow
        icon={Palette}
        title={t("settings.theme.title")}
        description={
          <>
            {t("settings.theme.desc")}
            {currentTheme && (
              <Flex
                as="span"
                pt={1}
                align="center"
                gap={2}
                fontSize="xs"
                color="bpim-muted"
              >
                <Text
                  display="inline-block"
                  h={3}
                  w={3}
                  rounded="full"
                  border
                  borderColor="bpim-border"
                  style={{ background: currentTheme.preview.primary }}
                />
                <span>{currentTheme.label}</span>
                {currentFontLabel && (
                  <>
                    <Text color="bpim-border">·</Text>
                    <Box as={Type} h={3} w={3} />
                    <span>{currentFontLabel}</span>
                  </>
                )}
              </Flex>
            )}
          </>
        }
      >
        <Box asChild w={{ base: "full", md: "auto" }} gap={2}>
          <Button variant="outline" onClick={() => setIsOpen(true)}>
            <Box as={Palette} h={4} w={4} />
            {t("settings.theme.customize")}
          </Button>
        </Box>
      </SettingRow>

      <ResponsiveSheet
        size="xl"
        open={isOpen}
        onOpenChange={setIsOpen}
        title={t("settings.theme.title")}
        description={t("settings.theme.savedInBrowser")}
      >
        <Flex overflowY="auto" maxH="[65vh]" p={6} direction="col" gap={6}>
          <ThemeGroup
            label={t("settings.theme.dark")}
            themes={darkStandard}
            current={current}
            onSelect={handleSelect}
          />
          <ThemeGroup
            label={t("settings.theme.light")}
            themes={lightThemes}
            current={current}
            onSelect={handleSelect}
          />
          <ThemeGroup
            label={t("settings.theme.gaming")}
            themes={darkVivid}
            current={current}
            onSelect={handleSelect}
          />
          <ThemeGroup
            label={t("settings.theme.homage")}
            themes={homageThemes}
            current={current}
            onSelect={handleSelect}
          />

          {current === "dark-v34" && (
            <ThemeBackgroundSettings
              store={v34BgStore}
              descKey="settings.theme.v34Bg.desc"
            />
          )}
          {current === "light-v20" && (
            <ThemeBackgroundSettings
              store={v20BgStore}
              descKey="settings.theme.v20Bg.desc"
            />
          )}

          <Flex
            borderT
            borderColor="bpim-border"
            pt={6}
            direction="col"
            gap={4}
          >
            <Flex direction="col" gap={1}>
              <Flex align="center" gap={2} color="bpim-primary">
                <Box as={Type} h={4} w={4} />
                <Text fontWeight="bold" fontSize="sm">
                  {t("settings.theme.font")}
                </Text>
              </Flex>
              <Text as="p" fontSize="xs" color="bpim-muted">
                {t("settings.theme.fontDesc")}
              </Text>
            </Flex>
            <Flex direction="col" gap={2}>
              {FONTS.map((font) => (
                <FontCard
                  key={font.id}
                  font={font}
                  selected={currentFont === font.id}
                  onSelect={handleFontSelect}
                />
              ))}
            </Flex>
          </Flex>
        </Flex>
      </ResponsiveSheet>
    </>
  );
}

function ThemeGroup({
  label,
  themes,
  current,
  onSelect,
}: {
  label: string;
  themes: typeof THEMES;
  current: ThemeId;
  onSelect: (id: ThemeId) => void;
}) {
  return (
    <Flex direction="col" gap={2}>
      <Text as="p" fontSize="xs" fontWeight="bold" color="bpim-subtle">
        {label}
      </Text>
      <Box
        display={{ base: "flex", sm: "grid" }}
        gap={2}
        overflowX="auto"
        pb={{ base: 1, sm: 0 }}
        cols={{ sm: 4, md: 6, lg: 8 }}
        overflow={{ sm: "visible" }}
      >
        {themes.map((theme) => (
          <ThemeCard
            key={theme.id}
            theme={theme}
            selected={current === theme.id}
            onSelect={onSelect}
          />
        ))}
      </Box>
    </Flex>
  );
}

function ThemeCard({
  theme,
  selected,
  onSelect,
}: {
  theme: (typeof THEMES)[number];
  selected: boolean;
  onSelect: (id: ThemeId) => void;
}) {
  const { preview } = theme;

  return (
    <Flex
      as="button"
      onClick={() => onSelect(theme.id)}
      group
      position="relative"
      direction="col"
      gap={1.5}
      rounded="xl"
      border={2}
      p={2}
      textAlign="left"
      w={{ base: 18, sm: "auto" }}
      shrink={{ base: 0, sm: true }}
      transition="all"
      duration={200}
      borderColor={selected ? "bpim-primary" : "bpim-border"}
      shadow={selected ? "[0_0_0_3px]" : undefined}
      shadowColor={selected ? "bpim-primary/20" : undefined}
      _hover={{
        scale: "[1.03]",
        borderColor: selected ? undefined : "bpim-primary/50",
      }}
      style={{ background: preview.bg }}
    >
      <Flex
        h={10}
        w="full"
        direction="col"
        gap={1}
        overflow="hidden"
        rounded="lg"
        p={1.5}
        style={{ background: preview.surface }}
      >
        <Flex align="center" gap={1}>
          <Box
            h={1.5}
            w={1.5}
            shrink={0}
            rounded="full"
            style={{ background: preview.primary }}
          />
          <Box
            h={1}
            w={8}
            rounded="full"
            opacity={40}
            style={{ background: preview.text }}
          />
        </Flex>
        <Box
          h={1}
          w="full"
          rounded="full"
          opacity={15}
          style={{ background: preview.text }}
        />
        <Box
          mt="auto"
          h={2.5}
          w={8}
          rounded
          style={{ background: preview.primary, opacity: 0.85 }}
        />
      </Flex>

      <Flex align="center" justify="between" gap={1}>
        <Text
          truncate
          fontSize="2xs"
          fontWeight="bold"
          leading="tight"
          style={{ color: preview.text }}
        >
          {theme.label}
        </Text>
        {selected && (
          <Flex
            as="span"
            h={3.5}
            w={3.5}
            shrink={0}
            align="center"
            justify="center"
            rounded="full"
            style={{ background: preview.primary }}
          >
            <Box as={Check} h={2} w={2} color="white" />
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}

function FontCard({
  font,
  selected,
  onSelect,
}: {
  font: (typeof FONTS)[number];
  selected: boolean;
  onSelect: (id: FontId) => void;
}) {
  return (
    <Flex
      as="button"
      onClick={() => onSelect(font.id)}
      align="center"
      justify="between"
      rounded="xl"
      border={2}
      px={4}
      py={3}
      textAlign="left"
      transition="all"
      duration={200}
      borderColor={selected ? "bpim-primary" : "bpim-border"}
      bg="bpim-surface"
      shadow={selected ? "[0_0_0_3px]" : undefined}
      shadowColor={selected ? "bpim-primary/20" : undefined}
      _hover={{
        scale: "[1.01]",
        borderColor: selected ? undefined : "bpim-primary/50",
      }}
    >
      <Flex direction="col" gap={0.5}>
        <Text
          fontSize="sm"
          fontWeight="bold"
          color="bpim-text"
          style={
            font.id !== "default" ? { fontFamily: font.cssFamily } : undefined
          }
        >
          {font.label}
        </Text>
        <Text
          fontSize="xs"
          color="bpim-muted"
          style={
            font.id !== "default" ? { fontFamily: font.cssFamily } : undefined
          }
        >
          ABCabc あいうえお アイウエオ 漢字
        </Text>
      </Flex>
      {selected && (
        <Flex
          as="span"
          h={5}
          w={5}
          shrink={0}
          align="center"
          justify="center"
          rounded="full"
          bg="bpim-primary"
        >
          <Box as={Check} h={3} w={3} color="white" />
        </Flex>
      )}
    </Flex>
  );
}
