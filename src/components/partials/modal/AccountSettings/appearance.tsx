"use client";

import HeaderBackgroundPicker from "@/components/ui/complex/user/header-background-picker/header-background-picker";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { useEditProfile } from "@/hooks/users/useEditProfile";
import CustomizeSection from "./customize";

type Edit = ReturnType<typeof useEditProfile>;

/** ヘッダーの背景と、概要ページのセクションの並び */
const AppearanceTab = ({
  formData,
  setFormData,
  trophies,
  setIsHeaderImageOpen,
}: Pick<Edit, "formData" | "setFormData" | "trophies"> & {
  setIsHeaderImageOpen: (open: boolean) => void;
}) => {
  const { t } = useTranslation();
  return (
    <>
      <Surface display="flex" padding="lg" direction="col" gap={3}>
        <Text as="p" textStyle="bodyStrong" tone="muted">
          {t("settings.profile.headerBg.label")}
        </Text>
        <HeaderBackgroundPicker
          value={formData.settings.headerBackground}
          onChange={(headerBackground) =>
            setFormData({
              ...formData,
              settings: { ...formData.settings, headerBackground },
            })
          }
          onPickImage={() => setIsHeaderImageOpen(true)}
          name={formData.userName || "Player Name"}
          avatar={
            <Box asChild h="full" w="full">
              <Avatar frame="raised">
                <AvatarImage src={formData.profileImage || undefined} />
                <AvatarFallback>{formData.userName.slice(0, 2)}</AvatarFallback>
              </Avatar>
            </Box>
          }
          labels={{
            none: t("settings.profile.headerBg.none"),
            color: t("settings.profile.headerBg.color"),
            gradient: t("settings.profile.headerBg.gradient"),
            image: t("settings.profile.headerBg.image"),
            change: t("settings.profile.headerBg.change"),
          }}
        />
      </Surface>

      <CustomizeSection
        settings={formData.settings}
        trophies={trophies}
        onChange={(settings) => setFormData({ ...formData, settings })}
      />
    </>
  );
};

export default AppearanceTab;
