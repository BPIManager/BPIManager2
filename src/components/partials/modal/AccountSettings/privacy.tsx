"use client";

import { Switch } from "@/components/ui/switch";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import ViewPermissionsSection from "@/components/partials/common/ViewPermissionsSection";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { useEditProfile } from "@/hooks/users/useEditProfile";
import FollowInviteSection from "./followInvite";

type Edit = ReturnType<typeof useEditProfile>;

/** アリーナ情報の公開範囲・プロフィールの公開・統計への協力 */
const PrivacyTab = ({
  formData,
  setFormData,
  arenaPrivacy,
  setArenaPrivacy,
}: Pick<
  Edit,
  "formData" | "setFormData" | "arenaPrivacy" | "setArenaPrivacy"
>) => {
  const { t } = useTranslation();
  return (
    <>
      <Surface display="flex" padding="lg" direction="col" gap={3}>
        <Text as="p" textStyle="bodyStrong" tone="muted">
          {t("settings.profile.privacy.title")}
        </Text>
        <Text as="p" textStyle="body" tone="muted">
          {t("settings.profile.privacy.desc1")}
          <br />
          {t("settings.profile.privacy.desc2")}
          <br />
          {t("settings.profile.privacy.desc3")}
        </Text>
        {(
          [
            {
              key: "showArenaClass",
              labelKey: "settings.profile.privacy.arenaClass",
            },
            {
              key: "showArea",
              labelKey: "settings.profile.privacy.area",
            },
            {
              key: "showGrade",
              labelKey: "settings.profile.privacy.grade",
            },
          ] as const
        ).map(({ key, labelKey }) => (
          <Flex key={key} align="center" justify="between">
            <Text textStyle="lead" tone="default">
              {t(labelKey)}
            </Text>
            <Box asChild shrink={0}>
              <Switch
                checked={arenaPrivacy[key]}
                onCheckedChange={(checked) =>
                  setArenaPrivacy({ ...arenaPrivacy, [key]: checked })
                }
              />
            </Box>
          </Flex>
        ))}
      </Surface>

      <Surface
        display="flex"
        padding="lg"
        align="center"
        justify="between"
        gap={4}
      >
        <Flex direction="col" gap={1}>
          <Text textStyle="heading" tone="default">
            {t("settings.profile.public.title")}
          </Text>
          <Text textStyle="body" tone="muted">
            {t("settings.profile.public.desc")}
          </Text>
          {!formData.isPublic && (
            <Text textStyle="bodyStrong" tone="danger">
              {t("settings.profile.public.warning")}
            </Text>
          )}
        </Flex>
        <Box asChild shrink={0}>
          <Switch
            checked={formData.isPublic}
            onCheckedChange={(checked) =>
              setFormData({ ...formData, isPublic: checked })
            }
          />
        </Box>
      </Surface>

      <Surface
        display="flex"
        padding="lg"
        align="center"
        justify="between"
        gap={4}
      >
        <Flex direction="col" gap={1}>
          <Text textStyle="heading" tone="default">
            {t("settings.profile.optionStats.title")}
          </Text>
          <Text textStyle="body" tone="muted">
            {t("settings.profile.optionStats.desc")}
          </Text>
        </Flex>
        <Box asChild shrink={0}>
          <Switch
            checked={formData.optionStats}
            onCheckedChange={(checked) =>
              setFormData({ ...formData, optionStats: checked })
            }
          />
        </Box>
      </Surface>

      {!formData.isPublic && <FollowInviteSection />}
      {!formData.isPublic && (
        <Surface variant="inset" padding="lg">
          <ViewPermissionsSection />
        </Surface>
      )}
    </>
  );
};

export default PrivacyTab;
