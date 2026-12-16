"use client";

import { useState } from "react";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { User2, Check, X, LogOut } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import { useUser } from "@/contexts/users/UserContext";
import { authActions } from "@/lib/firebase/auth";
import ImageUploadModal from "../ImageCrop/ui";
import { useEditProfile } from "@/hooks/users/useEditProfile";
import AvatarSection from "./avatar";
import HeaderBackgroundPicker from "@/components/ui/complex/user/header-background-picker/header-background-picker";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import FollowInviteSection from "./followInvite";
import ViewPermissionsSection from "@/components/partials/common/ViewPermissionsSection";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AccountSettings({ isOpen, onClose }: Props) {
  const { t } = useTranslation();
  const { user, isLoading } = useUser();
  const { isSignedIn } = authActions;
  const {
    formData,
    setFormData,
    arenaPrivacy,
    setArenaPrivacy,
    nameStatus,
    fbUid,
    isSubmitting,
    handleSubmit,
    isValid,
  } = useEditProfile(onClose);

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isHeaderImageOpen, setIsHeaderImageOpen] = useState(false);

  const validateIidxId = (id: string) => {
    if (!id) return false;
    return /^\d{8}$/.test(id.replace(/-/g, ""));
  };

  const handleXIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^A-Za-z0-9_]/g, "").slice(0, 15);
    setFormData({ ...formData, xId: value });
  };

  const isAutoPrompt = isOpen === undefined;
  const finalOpen = isOpen || (!isLoading && isSignedIn() && !user);

  return (
    <>
      <ResponsiveSheet
        size="xl"
        open={finalOpen}
        onOpenChange={(open) => {
          if (!open && user && onClose) onClose();
        }}
        icon={<Box as={User2} h={5} w={5} tone="muted" />}
        title={t("settings.profile.title")}
        footer={
          <>
            <Box asChild h={10} w="full" textStyle="heading">
              <Button
                disabled={!isValid || isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    {t("common.saving")}
                  </>
                ) : (
                  t("common.save")
                )}
              </Button>
            </Box>
          </>
        }
      >
        <Box flex={1} overflowY="auto">
          <Flex direction="col" gap={6} pad="xl">
            {isAutoPrompt && (
              <Surface
                display="flex"
                variant="danger"
                padding="lg"
                align="start"
                gap={3}
                tone="danger"
              >
                <Box as={LogOut} mt={0.5} h={4} w={4} shrink={0} />
                <Flex
                  flex={1}
                  wrap="wrap"
                  align="center"
                  justify="between"
                  gapX={4}
                  gapY={1}
                >
                  <Text as="p" textStyle="heading">
                    {t("settings.profile.wrongAccountAlert")}
                  </Text>
                  <TextLink
                    variant="inline"
                    as="button"
                    type="button"
                    onClick={() => authActions.logout()}
                    shrink={0}
                    textStyle="bodyStrong"
                    tone="default"
                  >
                    {t("nav.signOut")}
                  </TextLink>
                </Flex>
              </Surface>
            )}

            <Surface display="flex" padding="lg" direction="col" gap={3}>
              <Flex align="center" justify="between">
                <Text as="p" textStyle="bodyStrong" tone="muted">
                  {t("settings.profile.icon.label")}{" "}
                  <Text tone="danger">*</Text>
                </Text>
              </Flex>
              <Flex align="center" gap={4}>
                <AvatarSection
                  image={formData.profileImage}
                  onChange={(url) =>
                    setFormData({ ...formData, profileImage: url })
                  }
                  setIsImageModalOpen={setIsImageModalOpen}
                />
              </Flex>
              <Text as="p" textStyle="body" tone="muted">
                {t("settings.profile.icon.hint")}
              </Text>
            </Surface>

            <Surface display="flex" padding="lg" direction="col" gap={3}>
              <Text as="p" textStyle="bodyStrong" tone="muted">
                {t("settings.profile.headerBg.label")}
              </Text>
              <HeaderBackgroundPicker
                value={formData.headerBackground}
                onChange={(headerBackground) =>
                  setFormData({ ...formData, headerBackground })
                }
                onPickImage={() => setIsHeaderImageOpen(true)}
                name={formData.userName || "Player Name"}
                avatar={
                  <Box asChild h="full" w="full">
                    <Avatar frame="raised">
                      <AvatarImage src={formData.profileImage || undefined} />
                      <AvatarFallback>
                        {formData.userName.slice(0, 2)}
                      </AvatarFallback>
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
                  <Box
                    position="absolute"
                    right={3}
                    top="1/2"
                    translateY="-1/2"
                  >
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
              <Box asChild textStyle="bodyStrong" tone="muted">
                <Label>{t("settings.profile.xId.label")}</Label>
              </Box>
              <Box asChild h={10}>
                <InputGroup>
                  <InputGroupAddon>
                    <InputGroupText>@</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    value={formData.xId}
                    onChange={handleXIdChange}
                    placeholder="username"
                  />
                </InputGroup>
              </Box>
              <Text as="p" textStyle="body" tone="muted">
                {t("settings.profile.xId.hint")}
              </Text>
            </Flex>

            <Flex direction="col" gap={2}>
              <Box asChild textStyle="bodyStrong" tone="muted">
                <Label>{t("settings.profile.bio.label")}</Label>
              </Box>
              <Box asChild minH={22}>
                <Textarea
                  aria-invalid={formData.bio.length > 1000}
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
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
          </Flex>
        </Box>
      </ResponsiveSheet>

      {fbUid && (
        <ImageUploadModal
          uid={fbUid}
          isOpen={isImageModalOpen}
          onClose={() => setIsImageModalOpen(false)}
          onSuccess={(url) => setFormData({ ...formData, profileImage: url })}
        />
      )}
      {fbUid && (
        <ImageUploadModal
          uid={fbUid}
          kind="header"
          isOpen={isHeaderImageOpen}
          onClose={() => setIsHeaderImageOpen(false)}
          // 同じ保存先に上書きするため、URL を変えて古い画像のキャッシュを避ける
          onSuccess={(url) =>
            setFormData({
              ...formData,
              headerBackground: {
                type: "image",
                value: `${url}&v=${Date.now()}`,
              },
            })
          }
        />
      )}
    </>
  );
}
