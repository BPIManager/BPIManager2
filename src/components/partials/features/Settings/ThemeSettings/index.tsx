"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { THEMES, applyTheme, getStoredTheme } from "@/hooks/common/useTheme";
import { FONTS, applyFont, getStoredFont } from "@/hooks/common/useFont";
import { Check, Palette, Type } from "lucide-react";
import { ThemeId } from "@/types/ui/theme";
import { FontId } from "@/types/ui/font";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import ThemeBackgroundSettings from "./ThemeBackgroundSettings";
import { v34BgStore } from "@/hooks/v34/useV34Background";
import { v20BgStore } from "@/hooks/v20/useV20Background";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
            <Palette className="h-4 w-4" />
            <Text variant="inherit" weight="bold">
              {t("settings.theme.title")}
            </Text>
          </Inline>
          <Text as="p" variant="muted">
            {t("settings.theme.desc")}
          </Text>
          {currentTheme && (
            <Inline asChild align="center" gap="md">
              <Text as="div" variant="supporting" marginTop="xs">
                <Text
                  variant="inherit"
                  as="span"
                  display="inline-block"
                  className="h-3 w-3 rounded-full border border-bpim-border"
                  style={{ background: currentTheme.preview.primary }}
                />
                <span>{currentTheme.label}</span>
                {currentFontLabel && (
                  <>
                    <Text variant="inherit" color="border">
                      ·
                    </Text>
                    <Type className="h-3 w-3" />
                    <span>{currentFontLabel}</span>
                  </>
                )}
              </Text>
            </Inline>
          )}
        </Stack>
        <Button
          variant="outline"
          onClick={() => setIsOpen(true)}
          gap="md"
          responsiveWidth="md"
        >
          <Palette className="h-4 w-4" />
          {t("settings.theme.customize")}
        </Button>
      </Stack>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-[90vw] sm:max-w-2xl border-bpim-border bg-bpim-bg p-0 overflow-hidden shadow-2xl rounded-2xl">
          <DialogHeader className="p-6 pb-4 border-b border-bpim-border">
            <DialogTitle className="text-lg font-bold text-bpim-text">
              {t("settings.theme.title")}
            </DialogTitle>
            <Text as="p" variant="supporting" marginTop="xs">
              {t("settings.theme.savedInBrowser")}
            </Text>
          </DialogHeader>

          <Stack maxHeight="65vh" gap="3xl" scrollable padding="3xl">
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

            <Stack borderSide="top" paddingTop="3xl" gap="xl" border="default">
              <Stack gap="xs">
                <Inline foreground="primary" gap="md" align="center">
                  <Type className="h-4 w-4" />
                  <Text variant="inherit" size="sm" weight="bold">
                    {t("settings.theme.font")}
                  </Text>
                </Inline>
                <Text as="p" variant="supporting">
                  {t("settings.theme.fontDesc")}
                </Text>
              </Stack>
              <Stack gap="md">
                {FONTS.map((font) => (
                  <FontCard
                    key={font.id}
                    font={font}
                    selected={currentFont === font.id}
                    onSelect={handleFontSelect}
                  />
                ))}
              </Stack>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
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
    <Stack gap="md">
      <Text
        variant="inherit"
        as="p"
        size="xs"
        weight="bold"
        color="subtle"
        tracking="widest"
        transform="uppercase"
      >
        {label}
      </Text>
      <Inline
        overflowX="auto"
        smColumns={4}
        smOverflow="visible"
        mdColumns={6}
        lgColumns={8}
        paddingBottom="xs"
        smDisplay="grid"
        smPaddingBottom="none"
        gap="md"
        align="stretch"
      >
        {themes.map((theme) => (
          <ThemeCard
            key={theme.id}
            theme={theme}
            selected={current === theme.id}
            onSelect={onSelect}
          />
        ))}
      </Inline>
    </Stack>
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
    <Button
      variant="unstyled"
      onClick={() => onSelect(theme.id)}
      className={cn(
        "",
        "sm:w-auto sm:shrink",
        "",
        selected ? "shadow-[0_0_0_3px] shadow-bpim-primary/20" : "",
      )}
      group={true}
      position={"relative"}
      display={"flex"}
      direction={"column"}
      gap={"sm"}
      radius={"card"}
      borderWidth={2}
      padding={"md"}
      textAlign={"left"}
      width={"18"}
      noShrink={true}
      transition={"all"}
      transitionDuration={"normal"}
      hoverScale={"xs"}
      borderColor={!selected ? "default" : selected ? "primary" : undefined}
      hoverBorderColor={!selected ? "primary-muted" : undefined}
      style={{ background: preview.bg }}
    >
      <Stack
        height="10"
        overflow="hidden"
        style={{ background: preview.surface }}
        gap="xs"
        fullWidth
        radius="lg"
        padding="sm"
      >
        <Inline gap="xs" align="center">
          <div
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ background: preview.primary }}
          />
          <div
            className="h-1 w-8 rounded-full opacity-40"
            style={{ background: preview.text }}
          />
        </Inline>
        <div
          className="h-1 w-full rounded-full opacity-15"
          style={{ background: preview.text }}
        />
        <div
          className="mt-auto h-2.5 w-8 rounded"
          style={{ background: preview.primary, opacity: 0.85 }}
        />
      </Stack>

      <Inline gap="xs" align="center" justify="between">
        <Text
          style={{ color: preview.text }}
          variant="inherit"
          size="xs"
          weight="bold"
          leading="tight"
          truncate
        >
          {theme.label}
        </Text>
        {selected && (
          <Inline asChild gap="none" noShrink align="center" justify="center">
            <Text
              variant="inherit"
              as="span"
              className="h-3.5 w-3.5 rounded-full"
              style={{ background: preview.primary }}
            >
              <Check className="h-2 w-2 text-white" />
            </Text>
          </Inline>
        )}
      </Inline>
    </Button>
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
    <Button
      variant="unstyled"
      onClick={() => onSelect(font.id)}
      className={cn(
        "",
        "",
        selected ? "shadow-[0_0_0_3px] shadow-bpim-primary/20" : "",
      )}
      display={"flex"}
      align={"center"}
      justify={"between"}
      radius={"card"}
      borderWidth={2}
      paddingX={"xl"}
      paddingY={"lg"}
      textAlign={"left"}
      transition={"all"}
      transitionDuration={"normal"}
      hoverScale={"micro"}
      borderColor={!selected ? "default" : selected ? "primary" : undefined}
      surface={!selected ? "base" : selected ? "base" : undefined}
      hoverBorderColor={!selected ? "primary-muted" : undefined}
    >
      <Stack gap="micro">
        <Text
          variant="strong"
          style={
            font.id !== "default" ? { fontFamily: font.cssFamily } : undefined
          }
        >
          {font.label}
        </Text>
        <Text
          variant="supporting"
          style={
            font.id !== "default" ? { fontFamily: font.cssFamily } : undefined
          }
        >
          ABCabc あいうえお アイウエオ 漢字
        </Text>
      </Stack>
      {selected && (
        <Inline asChild gap="none" noShrink align="center" justify="center">
          <Text
            variant="inherit"
            as="span"
            width="5"
            className="h-5 rounded-full bg-bpim-primary"
          >
            <Check className="h-3 w-3 text-white" />
          </Text>
        </Inline>
      )}
    </Button>
  );
}
