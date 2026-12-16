"use client";

import type React from "react";
import { Check, X } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import ProfileLinksEditor from "@/components/ui/complex/user/profile-links-editor/profile-links-editor";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { useEditProfile } from "@/hooks/users/useEditProfile";
import AvatarSection from "./avatar";

type Edit = ReturnType<typeof useEditProfile>;

const validateIidxId = (id: string) =>
  !!id && /^\d{8}$/.test(id.replace(/-/g, ""));

/** アイコン・表示名・IIDX ID・リンク・自己紹介 */
const BasicTab = ({
  formData,
  setFormData,
  nameStatus,
  setIsImageModalOpen,
}: Pick<Edit, "formData" | "setFormData" | "nameStatus"> & {
  setIsImageModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { t } = useTranslation();
  return (
    <>
      <Surface display="flex" padding="lg" direction="col" gap={3}>
        <Flex align="center" justify="between">
          <Text as="p" textStyle="bodyStrong" tone="muted">
            {t("settings.profile.icon.label")} <Text tone="danger">*</Text>
          </Text>
        </Flex>
        <Flex align="center" gap={4}>
          <AvatarSection
            image={formData.profileImage}
            onChange={(url) => setFormData({ ...formData, profileImage: url })}
            setIsImageModalOpen={setIsImageModalOpen}
          />
        </Flex>
        <Text as="p" textStyle="body" tone="muted">
          {t("settings.profile.icon.hint")}
        </Text>
      </Surface>

      <Grid cols={{ base: 1, sm: 2 }} gap={4}>
        <Flex direction="col" gap={2}>
          <Box asChild textStyle="bodyStrong" tone="muted">
            <Label>
              {t("settings.profile.displayName.label")}{" "}
              <Text tone="danger">*</Text>
            </Label>
          </Box>
          <Box position="relative">
            <Box asChild h={10} padR="2xl">
              <Input
                aria-invalid={!!nameStatus.error}
                value={formData.userName}
                onChange={(e) =>
                  setFormData({ ...formData, userName: e.target.value })
                }
                placeholder="Player Name"
              />
            </Box>
            <Box position="absolute" right={3} top="1/2" translateY="-1/2">
              {nameStatus.isChecking ? (
                <Box asChild tone="muted">
                  <LoadingSpinner size="sm" />
                </Box>
              ) : formData.userName && !nameStatus.error ? (
                <Box as={Check} h={4} w={4} tone="success" />
              ) : nameStatus.error ? (
                <Box as={X} h={4} w={4} tone="danger" />
              ) : null}
            </Box>
          </Box>
          {nameStatus.error ? (
            <Text as="p" textStyle="bodyStrong" tone="danger">
              {nameStatus.error}
            </Text>
          ) : (
            <Text as="p" textStyle="body" tone="muted">
              {nameStatus.isChecking
                ? t("settings.profile.displayName.checking")
                : t("settings.profile.displayName.hint")}
            </Text>
          )}
        </Flex>

        <Flex direction="col" gap={2}>
          <Box asChild textStyle="bodyStrong" tone="muted">
            <Label>
              IIDX ID <Text tone="danger">*</Text>
            </Label>
          </Box>
          <Box asChild h={10} numeric>
            <Input
              aria-invalid={!validateIidxId(formData.iidxId)}
              value={formData.iidxId}
              onChange={(e) =>
                setFormData({ ...formData, iidxId: e.target.value })
              }
              placeholder="00000000"
            />
          </Box>
          {!validateIidxId(formData.iidxId) ? (
            <Text as="p" textStyle="bodyStrong" tone="danger">
              {t("settings.profile.iidxId.error")}
            </Text>
          ) : (
            <Text as="p" textStyle="body" tone="muted">
              {t("settings.profile.iidxId.hint")}
            </Text>
          )}
        </Flex>
      </Grid>

      <Flex direction="col" gap={2}>
        <Text as="p" textStyle="bodyStrong" tone="muted">
          {t("settings.profile.links.label")}
        </Text>
        <ProfileLinksEditor
          links={formData.settings.links}
          onChange={(links) =>
            setFormData({
              ...formData,
              settings: { ...formData.settings, links },
            })
          }
          labels={{
            x: "X",
            youtube: "YouTube",
            note: "note",
            add: t("settings.profile.links.add"),
            remove: t("common.delete"),
          }}
        />
      </Flex>

      <Flex direction="col" gap={2}>
        <Box asChild textStyle="bodyStrong" tone="muted">
          <Label>{t("settings.profile.bio.label")}</Label>
        </Box>
        <Box asChild minH={22}>
          <Textarea
            aria-invalid={formData.bio.length > 1000}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder={t("settings.profile.bio.placeholder")}
          />
        </Box>
        <Text
          as="p"
          textAlign="right"
          textStyle={formData.bio.length > 1000 ? "bodyStrong" : "body"}
          tone={formData.bio.length > 1000 ? "danger" : "muted"}
        >
          {formData.bio.length} / 1000
        </Text>
      </Flex>
    </>
  );
};

export default BasicTab;
