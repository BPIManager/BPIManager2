"use client";

import { useState } from "react";
import { User2, Check, X, LogOut } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

import Text from "@/components/ui/complex/typography/text";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";

import { useUser } from "@/contexts/users/UserContext";
import { authActions } from "@/lib/firebase/auth";
import ImageUploadModal from "../ImageCrop/ui";
import { useEditProfile } from "@/hooks/users/useEditProfile";
import AvatarSection from "./avatar";
import FollowInviteSection from "./followInvite";
import ViewPermissionsSection from "@/components/partials/common/ViewPermissionsSection";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";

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
      <Dialog
        open={finalOpen}
        onOpenChange={(open) => {
          if (!open && user && onClose) onClose();
        }}
      >
        <DialogContent className="flex max-h-[90vh] sm:max-w-2xl flex-col overflow-hidden rounded-2xl border-bpim-border bg-bpim-bg p-0 shadow-2xl">
          <DialogHeader className="shrink-0 border-b border-bpim-border px-6 py-4">
            <Inline gap="lg">
              <User2 className="h-5 w-5 text-bpim-muted" />
              <DialogTitle className="text-lg font-bold tracking-tight text-bpim-text">
                {t("settings.profile.title")}
              </DialogTitle>
            </Inline>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <Stack gap="3xl" padding="3xl">
              {isAutoPrompt && (
                <Inline
                  gap="lg"
                  borderColor="danger-soft"
                  background="danger-faint-8"
                  foreground="danger"
                  align="start"
                  radius="card"
                  border="default"
                  paddingX="xl"
                  paddingY="lg"
                >
                  <LogOut className="mt-0.5 h-4 w-4 shrink-0" />
                  <Inline gapX="xl" gapY="xs" wrap justify="between" grow>
                    <Text variant="inherit" as="p" size="sm" weight="bold">
                      {t("settings.profile.wrongAccountAlert")}
                    </Text>
                    <Button
                      onClick={() => authActions.logout()}
                      textSize="xs"
                      noShrink
                      underline
                      hoverNoUnderline
                      weight="bold"
                    >
                      {t("nav.signOut")}
                    </Button>
                  </Inline>
                </Inline>
              )}

              <Stack
                gap="lg"
                surface="subtle"
                padding="xl"
                radius="card"
                border="default"
              >
                <Inline gap="none" justify="between">
                  <Text as="p" variant="field-label">
                    {t("settings.profile.icon.label")}{" "}
                    <Text variant="inherit" color="danger">
                      *
                    </Text>
                  </Text>
                </Inline>
                <Inline gap="xl">
                  <AvatarSection
                    image={formData.profileImage}
                    onChange={(url) =>
                      setFormData({ ...formData, profileImage: url })
                    }
                    setIsImageModalOpen={setIsImageModalOpen}
                  />
                </Inline>
                <Text as="p" variant="field-hint">
                  {t("settings.profile.icon.hint")}
                </Text>
              </Stack>

              <Grid gap="xl" columns={1} smColumns={2}>
                <Stack gap="md">
                  <Text as="label" variant="field-label">
                    {t("settings.profile.displayName.label")}{" "}
                    <Text variant="inherit" color="danger">
                      *
                    </Text>
                  </Text>
                  <div className="relative">
                    <Input
                      className={cn(
                        "h-10 bg-bpim-surface-2/60 border-bpim-border pr-9 focus-visible:ring-blue-500",
                        nameStatus.error &&
                          "border-bpim-danger focus-visible:ring-bpim-danger",
                      )}
                      value={formData.userName}
                      onChange={(e) =>
                        setFormData({ ...formData, userName: e.target.value })
                      }
                      placeholder="Player Name"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {nameStatus.isChecking ? (
                        <LoadingSpinner size="sm" className="text-bpim-muted" />
                      ) : formData.userName && !nameStatus.error ? (
                        <Check className="h-4 w-4 text-bpim-success" />
                      ) : nameStatus.error ? (
                        <X className="h-4 w-4 text-bpim-danger" />
                      ) : null}
                    </div>
                  </div>
                  {nameStatus.error ? (
                    <Text
                      variant="inherit"
                      as="p"
                      size="11px"
                      weight="bold"
                      color="danger"
                    >
                      {nameStatus.error}
                    </Text>
                  ) : (
                    <Text as="p" variant="field-hint">
                      {nameStatus.isChecking
                        ? t("settings.profile.displayName.checking")
                        : t("settings.profile.displayName.hint")}
                    </Text>
                  )}
                </Stack>

                <Stack gap="md">
                  <Text as="label" variant="field-label">
                    IIDX ID{" "}
                    <Text variant="inherit" color="danger">
                      *
                    </Text>
                  </Text>
                  <Input
                    className={cn(
                      "h-10 bg-bpim-surface-2/60 border-bpim-border font-mono focus-visible:ring-blue-500",
                      !validateIidxId(formData.iidxId) &&
                        "border-bpim-danger focus-visible:ring-bpim-danger",
                    )}
                    value={formData.iidxId}
                    onChange={(e) =>
                      setFormData({ ...formData, iidxId: e.target.value })
                    }
                    placeholder="00000000"
                  />
                  {!validateIidxId(formData.iidxId) ? (
                    <Text
                      variant="inherit"
                      as="p"
                      size="11px"
                      weight="bold"
                      color="danger"
                    >
                      {t("settings.profile.iidxId.error")}
                    </Text>
                  ) : (
                    <Text as="p" variant="field-hint">
                      {t("settings.profile.iidxId.hint")}
                    </Text>
                  )}
                </Stack>
              </Grid>

              <Stack gap="md">
                <Text as="label" variant="field-label">
                  {t("settings.profile.xId.label")}
                </Text>
                <Inline
                  gap="none"
                  overflow="hidden"
                  height="10"
                  focusWithinRing="control"
                  align="stretch"
                  radius="md"
                  border="default"
                  surface="subtle"
                >
                  <Inline asChild align="center" border="default" paddingX="lg">
                    <Text className="border-r" as="div" variant="muted">
                      @
                    </Text>
                  </Inline>
                  <input
                    className="flex-1 bg-transparent px-3 py-2 text-sm text-bpim-text outline-none placeholder:text-bpim-subtle"
                    value={formData.xId}
                    onChange={handleXIdChange}
                    placeholder="username"
                  />
                </Inline>
                <Text as="p" variant="field-hint">
                  {t("settings.profile.xId.hint")}
                </Text>
              </Stack>

              <Stack gap="md">
                <Text as="label" variant="field-label">
                  {t("settings.profile.bio.label")}
                </Text>
                <Textarea
                  className={cn(
                    "min-h-22 bg-bpim-surface-2/60 border-bpim-border focus-visible:ring-blue-500",
                    formData.bio.length > 1000 && "border-bpim-danger",
                  )}
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  placeholder={t("settings.profile.bio.placeholder")}
                />
                <Text
                  as="p"
                  variant="inherit"
                  align="right"
                  size="11px"
                  weight={formData.bio.length > 1000 ? "bold" : "normal"}
                  color={formData.bio.length > 1000 ? "danger" : "muted"}
                >
                  {formData.bio.length} / 1000
                </Text>
              </Stack>

              <Stack
                gap="lg"
                surface="subtle"
                padding="xl"
                radius="card"
                border="default"
              >
                <Text as="p" variant="field-label">
                  {t("settings.profile.privacy.title")}
                </Text>
                <Text as="p" variant="field-hint">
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
                  <Inline key={key} gap="none" justify="between">
                    <Text variant="body">{t(labelKey)}</Text>
                    <Switch
                      checked={arenaPrivacy[key]}
                      onCheckedChange={(checked) =>
                        setArenaPrivacy({ ...arenaPrivacy, [key]: checked })
                      }
                    />
                  </Inline>
                ))}
              </Stack>

              <Inline
                gap="xl"
                surface="subtle"
                padding="xl"
                radius="card"
                border="default"
                justify="between"
              >
                <Stack gap="xs">
                  <Text variant="strong">
                    {t("settings.profile.public.title")}
                  </Text>
                  <Text variant="field-hint">
                    {t("settings.profile.public.desc")}
                  </Text>
                  {!formData.isPublic && (
                    <Text
                      variant="field-hint"
                      weight="bold"
                      color="danger"
                      marginTop="micro"
                    >
                      {t("settings.profile.public.warning")}
                    </Text>
                  )}
                </Stack>
                <Switch
                  checked={formData.isPublic}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isPublic: checked })
                  }
                />
              </Inline>

              <Inline
                gap="xl"
                surface="subtle"
                padding="xl"
                radius="card"
                border="default"
                justify="between"
              >
                <Stack gap="xs">
                  <Text variant="strong">
                    {t("settings.profile.optionStats.title")}
                  </Text>
                  <Text variant="field-hint">
                    {t("settings.profile.optionStats.desc")}
                  </Text>
                </Stack>
                <Switch
                  checked={formData.optionStats}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, optionStats: checked })
                  }
                />
              </Inline>

              {!formData.isPublic && <FollowInviteSection />}
              {!formData.isPublic && (
                <ViewPermissionsSection
                  surface="subtle"
                  padding="xl"
                  radius="card"
                  border="default"
                />
              )}
            </Stack>
          </div>

          <DialogFooter className="shrink-0 border-t border-bpim-border px-6 py-4">
            <Button
              variant="primary"
              size="lg"
              activeScale="subtle"
              disabled={!isValid || isSubmitting}
              onClick={handleSubmit}
              fullWidth
              weight="black"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  {t("common.saving")}
                </>
              ) : (
                t("common.save")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
