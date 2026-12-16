"use client";

import { useState } from "react";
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
import FollowInviteSection from "./followInvite";
import ViewPermissionsSection from "@/components/partials/common/ViewPermissionsSection";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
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
        icon={<Box as={User2} h={5} w={5} color="bpim-muted" />}
        title={t("settings.profile.title")}
        footer={
          <>
            <Box
              asChild
              h={10}
              w="full"
              rounded="xl"
              bg="bpim-primary"
              fontSize="sm"
              fontWeight="black"
              _hover={{ bg: "bpim-primary/90" }}
              _active={{ scale: "[0.98]" }}
              _disabled={{ opacity: 50 }}
            >
              <Button
                disabled={!isValid || isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                  <>
                    <Box asChild mr={2}>
                      <LoadingSpinner size="sm" />
                    </Box>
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
          <Flex direction="col" gap={6} p={6}>
            {isAutoPrompt && (
              <Flex
                align="start"
                gap={3}
                rounded="xl"
                border
                borderColor="bpim-danger/30"
                bg="bpim-danger/8"
                px={4}
                py={3}
                color="bpim-danger"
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
                  <Text as="p" fontSize="sm" fontWeight="bold">
                    {t("settings.profile.wrongAccountAlert")}
                  </Text>
                  <Box
                    as="button"
                    onClick={() => authActions.logout()}
                    shrink={0}
                    fontSize="xs"
                    fontWeight="bold"
                    underline
                    _hover={{ noUnderline: true }}
                  >
                    {t("nav.signOut")}
                  </Box>
                </Flex>
              </Flex>
            )}

            <Flex
              direction="col"
              gap={3}
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/60"
              p={4}
            >
              <Flex align="center" justify="between">
                <Text as="p" fontSize="xs" fontWeight="bold" color="bpim-muted">
                  {t("settings.profile.icon.label")}{" "}
                  <Text color="bpim-danger">*</Text>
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
              <Text as="p" fontSize="xs" color="bpim-muted">
                {t("settings.profile.icon.hint")}
              </Text>
            </Flex>

            <Grid cols={{ base: 1, sm: 2 }} gap={4}>
              <Flex direction="col" gap={2}>
                <Box asChild fontSize="xs" fontWeight="bold" color="bpim-muted">
                  <Label>
                    {t("settings.profile.displayName.label")}{" "}
                    <Text color="bpim-danger">*</Text>
                  </Label>
                </Box>
                <Box position="relative">
                  <Box
                    asChild
                    h={10}
                    bg="bpim-surface-2/60"
                    borderColor={
                      nameStatus.error ? "bpim-danger" : "bpim-border"
                    }
                    pr={9}
                    _focusVisible={{
                      ringColor: nameStatus.error ? "bpim-danger" : "blue-500",
                    }}
                  >
                    <Input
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
                      <Box asChild color="bpim-muted">
                        <LoadingSpinner size="sm" />
                      </Box>
                    ) : formData.userName && !nameStatus.error ? (
                      <Box as={Check} h={4} w={4} color="bpim-success" />
                    ) : nameStatus.error ? (
                      <Box as={X} h={4} w={4} color="bpim-danger" />
                    ) : null}
                  </Box>
                </Box>
                {nameStatus.error ? (
                  <Text
                    as="p"
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-danger"
                  >
                    {nameStatus.error}
                  </Text>
                ) : (
                  <Text as="p" fontSize="xs" color="bpim-muted">
                    {nameStatus.isChecking
                      ? t("settings.profile.displayName.checking")
                      : t("settings.profile.displayName.hint")}
                  </Text>
                )}
              </Flex>

              <Flex direction="col" gap={2}>
                <Box asChild fontSize="xs" fontWeight="bold" color="bpim-muted">
                  <Label>
                    IIDX ID <Text color="bpim-danger">*</Text>
                  </Label>
                </Box>
                <Box
                  asChild
                  h={10}
                  bg="bpim-surface-2/60"
                  borderColor={
                    !validateIidxId(formData.iidxId)
                      ? "bpim-danger"
                      : "bpim-border"
                  }
                  fontFamily="mono"
                  _focusVisible={{
                    ringColor: !validateIidxId(formData.iidxId)
                      ? "bpim-danger"
                      : "blue-500",
                  }}
                >
                  <Input
                    value={formData.iidxId}
                    onChange={(e) =>
                      setFormData({ ...formData, iidxId: e.target.value })
                    }
                    placeholder="00000000"
                  />
                </Box>
                {!validateIidxId(formData.iidxId) ? (
                  <Text
                    as="p"
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-danger"
                  >
                    {t("settings.profile.iidxId.error")}
                  </Text>
                ) : (
                  <Text as="p" fontSize="xs" color="bpim-muted">
                    {t("settings.profile.iidxId.hint")}
                  </Text>
                )}
              </Flex>
            </Grid>

            <Flex direction="col" gap={2}>
              <Box asChild fontSize="xs" fontWeight="bold" color="bpim-muted">
                <Label>{t("settings.profile.xId.label")}</Label>
              </Box>
              <Flex
                h={10}
                overflow="hidden"
                rounded="md"
                border
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                _focusWithin={{ ring: 2, ringColor: "blue-500" }}
              >
                <Flex
                  align="center"
                  borderR
                  borderColor="bpim-border"
                  px={3}
                  fontSize="sm"
                  color="bpim-muted"
                >
                  @
                </Flex>
                <Box
                  asChild
                  flex={1}
                  bg="transparent"
                  px={3}
                  py={2}
                  fontSize="sm"
                  color="bpim-text"
                  outline="none"
                  _placeholder={{ color: "bpim-subtle" }}
                >
                  <input
                    value={formData.xId}
                    onChange={handleXIdChange}
                    placeholder="username"
                  />
                </Box>
              </Flex>
              <Text as="p" fontSize="xs" color="bpim-muted">
                {t("settings.profile.xId.hint")}
              </Text>
            </Flex>

            <Flex direction="col" gap={2}>
              <Box asChild fontSize="xs" fontWeight="bold" color="bpim-muted">
                <Label>{t("settings.profile.bio.label")}</Label>
              </Box>
              <Box
                asChild
                minH={22}
                bg="bpim-surface-2/60"
                borderColor={
                  formData.bio.length > 1000 ? "bpim-danger" : "bpim-border"
                }
                _focusVisible={{ ringColor: "blue-500" }}
              >
                <Textarea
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
                fontSize="xs"
                fontWeight={formData.bio.length > 1000 ? "bold" : undefined}
                color={
                  formData.bio.length > 1000 ? "bpim-danger" : "bpim-muted"
                }
              >
                {formData.bio.length} / 1000
              </Text>
            </Flex>

            <Flex
              direction="col"
              gap={3}
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/60"
              p={4}
            >
              <Text as="p" fontSize="xs" fontWeight="bold" color="bpim-muted">
                {t("settings.profile.privacy.title")}
              </Text>
              <Text as="p" fontSize="xs" color="bpim-muted">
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
                  <Text fontSize="sm" color="bpim-text">
                    {t(labelKey)}
                  </Text>
                  <Box asChild shrink={0} _checked={{ bg: "bpim-primary" }}>
                    <Switch
                      checked={arenaPrivacy[key]}
                      onCheckedChange={(checked) =>
                        setArenaPrivacy({ ...arenaPrivacy, [key]: checked })
                      }
                    />
                  </Box>
                </Flex>
              ))}
            </Flex>

            <Flex
              align="center"
              justify="between"
              gap={4}
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/60"
              p={4}
            >
              <Flex direction="col" gap={1}>
                <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                  {t("settings.profile.public.title")}
                </Text>
                <Text fontSize="xs" color="bpim-muted">
                  {t("settings.profile.public.desc")}
                </Text>
                {!formData.isPublic && (
                  <Text
                    mt={0.5}
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-danger"
                  >
                    {t("settings.profile.public.warning")}
                  </Text>
                )}
              </Flex>
              <Box asChild shrink={0} _checked={{ bg: "bpim-primary" }}>
                <Switch
                  checked={formData.isPublic}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isPublic: checked })
                  }
                />
              </Box>
            </Flex>

            <Flex
              align="center"
              justify="between"
              gap={4}
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/60"
              p={4}
            >
              <Flex direction="col" gap={1}>
                <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                  {t("settings.profile.optionStats.title")}
                </Text>
                <Text fontSize="xs" color="bpim-muted">
                  {t("settings.profile.optionStats.desc")}
                </Text>
              </Flex>
              <Box asChild shrink={0} _checked={{ bg: "bpim-primary" }}>
                <Switch
                  checked={formData.optionStats}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, optionStats: checked })
                  }
                />
              </Box>
            </Flex>

            {!formData.isPublic && <FollowInviteSection />}
            {!formData.isPublic && (
              <Box
                asChild
                rounded="xl"
                border
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                p={4}
              >
                <ViewPermissionsSection />
              </Box>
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
    </>
  );
}
