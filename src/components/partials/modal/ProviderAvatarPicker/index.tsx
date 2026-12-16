"use client";

import { useState } from "react";
import { auth } from "@/lib/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import {
  GoogleIcon,
  LineIcon,
  XIcon,
} from "@/components/partials/common/Auth/ProviderIcons";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface ProviderAvatarInfo {
  providerId: string;
  labelKey: TranslationKey;
  Icon: (props: { className?: string }) => React.JSX.Element;
}

/** 画像を提供しうる SNS 連携（メールアドレスは画像を持たないため対象外） */
const AVATAR_PROVIDERS: ProviderAvatarInfo[] = [
  {
    providerId: "google.com",
    labelKey: "settings.linked.provider.google",
    Icon: GoogleIcon,
  },
  {
    providerId: "twitter.com",
    labelKey: "settings.linked.provider.twitter",
    Icon: XIcon,
  },
  {
    providerId: "oidc.line",
    labelKey: "settings.linked.provider.line",
    Icon: LineIcon,
  },
];

/**
 * プロフィール画像として保存する URL に整える。X の画像は `_normal` を外して大きいサイズにする
 * （従来の「連携先アカウントのアイコン」と同じ変換）。
 */
const toProfileImageUrl = (url: string) => url.replace("_normal", "");

interface Candidate extends ProviderAvatarInfo {
  url: string;
}

const collectCandidates = (): Candidate[] => {
  const providerData = auth.currentUser?.providerData ?? [];
  return AVATAR_PROVIDERS.flatMap((info) => {
    const photo = providerData.find(
      (p) => p.providerId === info.providerId,
    )?.photoURL;
    return photo ? [{ ...info, url: toProfileImageUrl(photo) }] : [];
  });
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 決定時に選んだ画像 URL を渡す */
  onSelect: (url: string) => void;
}

/**
 * 連携先アカウントの画像から、プロフィール画像を選ぶモーダル。選択中の画像をプレビューしてから決定する。
 */
export default function ProviderAvatarPicker({
  open,
  onOpenChange,
  onSelect,
}: Props) {
  if (!open) return null;
  return (
    <PickerBody
      onSelect={(url) => {
        onSelect(url);
        onOpenChange(false);
      }}
      onCancel={() => onOpenChange(false)}
    />
  );
}

/** モーダルが開いている間だけマウントされ、開くたびに候補と選択を初期化する */
function PickerBody({
  onSelect,
  onCancel,
}: {
  onSelect: (url: string) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [candidates] = useState(collectCandidates);
  const currentPhoto = auth.currentUser?.photoURL
    ? toProfileImageUrl(auth.currentUser.photoURL)
    : null;
  const defaultId =
    candidates.find((c) => c.url === currentPhoto)?.providerId ??
    candidates[0]?.providerId ??
    null;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeId = selectedId ?? defaultId;
  const active = candidates.find((c) => c.providerId === activeId);

  const title = t("settings.profile.avatar.picker.title");
  const cancel = (
    <Button variant="outline" onClick={onCancel}>
      {t("settings.profile.avatar.picker.cancel")}
    </Button>
  );
  if (candidates.length === 0) {
    return (
      <ResponsiveSheet
        open
        onOpenChange={(o) => !o && onCancel()}
        title={title}
        footer={cancel}
      >
        <EmptyState
          size="compact"
          title={t("settings.profile.avatar.picker.empty")}
        />
      </ResponsiveSheet>
    );
  }

  return (
    <ResponsiveSheet
      open
      onOpenChange={(o) => !o && onCancel()}
      title={title}
      footer={
        <>
          {cancel}
          <Button
            disabled={!active}
            onClick={() => active && onSelect(active.url)}
          >
            {t("settings.profile.avatar.picker.apply")}
          </Button>
        </>
      }
    >
      <Flex direction="col" align="center" gap={2}>
        <Box
          asChild
          h={24}
          w={24}
          border={2}
          borderColor="bpim-primary"
          shadow="lg"
          shadowColor="bpim-primary/20"
        >
          <Avatar>
            <Box asChild objectFit="cover">
              <AvatarImage src={active?.url} alt="" />
            </Box>
            <Box asChild bg="bpim-surface-2" color="bpim-muted" fontSize="xs">
              <AvatarFallback>
                {t("settings.profile.avatar.picker.preview")}
              </AvatarFallback>
            </Box>
          </Avatar>
        </Box>
      </Flex>

      <Flex direction="col" gap={3}>
        {candidates.map((c) => {
          const isActive = c.providerId === activeId;
          return (
            <button
              key={c.providerId}
              type="button"
              onClick={() => setSelectedId(c.providerId)}
              className={
                "flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-colors " +
                (isActive
                  ? "border-bpim-primary bg-bpim-surface shadow-[0_0_0_3px] shadow-bpim-primary/20"
                  : "border-bpim-border bg-bpim-surface-2/40 hover:bg-bpim-overlay")
              }
            >
              <Flex
                as="span"
                align="center"
                gap={3}
                fontSize="sm"
                fontWeight="bold"
                color="bpim-text"
              >
                <Box asChild h={4} w={4} color="bpim-muted">
                  <c.Icon />
                </Box>
                {t(c.labelKey)}
              </Flex>
              <Box asChild h={8} w={8}>
                <Avatar>
                  <Box asChild objectFit="cover">
                    <AvatarImage src={c.url} alt="" />
                  </Box>
                  <Box
                    asChild
                    bg="bpim-surface-2"
                    color="bpim-muted"
                    fontSize="2xs"
                  >
                    <AvatarFallback>{t(c.labelKey)}</AvatarFallback>
                  </Box>
                </Avatar>
              </Box>
            </button>
          );
        })}
      </Flex>
    </ResponsiveSheet>
  );
}
