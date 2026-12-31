"use client";

import { useState } from "react";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { User2, LogOut } from "lucide-react";
import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import { Button } from "@/components/ui/button";

import { useUser } from "@/contexts/users/UserContext";
import { authActions } from "@/lib/firebase/auth";
import ImageUploadModal from "../ImageCrop/ui";
import { useEditProfile } from "@/hooks/users/useEditProfile";
import BasicTab from "./basic";
import AppearanceTab from "./appearance";
import PrivacyTab from "./privacy";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    trophies,
  } = useEditProfile(onClose);

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isHeaderImageOpen, setIsHeaderImageOpen] = useState(false);
  const [tab, setTab] = useState<"basic" | "appearance" | "privacy">("basic");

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
                    <TileLoader />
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
              <Flex direction="col" gap={1}>
                <Text as="h3" textStyle="title">
                  {t("settings.profile.welcome.title")}
                </Text>
                <Text as="p" textStyle="body" tone="muted">
                  {t("settings.profile.welcome.desc")}
                </Text>
              </Flex>
            )}

            <SegmentedControl
              label={t("settings.profile.title")}
              value={tab}
              onChange={setTab}
              fullWidth
              options={[
                { value: "basic", label: t("settings.profile.tab.basic") },
                {
                  value: "appearance",
                  label: t("settings.profile.tab.appearance"),
                },
                { value: "privacy", label: t("settings.profile.tab.privacy") },
              ]}
            />
            {tab === "basic" && (
              <BasicTab
                formData={formData}
                setFormData={setFormData}
                nameStatus={nameStatus}
                setIsImageModalOpen={setIsImageModalOpen}
              />
            )}
            {tab === "appearance" && (
              <AppearanceTab
                formData={formData}
                setFormData={setFormData}
                trophies={trophies}
                setIsHeaderImageOpen={setIsHeaderImageOpen}
              />
            )}
            {tab === "privacy" && (
              <PrivacyTab
                formData={formData}
                setFormData={setFormData}
                arenaPrivacy={arenaPrivacy}
                setArenaPrivacy={setArenaPrivacy}
              />
            )}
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
              settings: {
                ...formData.settings,
                headerBackground: {
                  type: "image",
                  value: `${url}&v=${Date.now()}`,
                },
              },
            })
          }
        />
      )}
    </>
  );
}
