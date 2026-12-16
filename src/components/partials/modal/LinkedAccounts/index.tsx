"use client";

import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { Link2, Mail, ShieldCheck } from "lucide-react";
import {
  GoogleIcon,
  LineIcon,
  XIcon,
} from "@/components/partials/common/Auth/ProviderIcons";
import {
  GoogleAuthProvider,
  linkWithPopup,
  OAuthProvider,
  TwitterAuthProvider,
  type AuthProvider,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import EmailLoginModal, {
  type EmailModalMode,
} from "@/components/partials/modal/EmailLogin";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useLinkedAccounts } from "@/hooks/auth/useLinkedAccounts";
import { unlinkProvider } from "@/services/swr/auth/linkedAccounts";
import {
  EMAIL_PROVIDER_ID,
  type LinkedAccount,
} from "@/types/auth/linkedAccounts";
import type { TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface SocialProvider {
  providerId: string;
  labelKey: TranslationKey;
  Icon: (props: { className?: string }) => React.JSX.Element;
  create: () => AuthProvider;
}

const SOCIAL_PROVIDERS: SocialProvider[] = [
  {
    providerId: "google.com",
    labelKey: "settings.linked.provider.google",
    Icon: GoogleIcon,
    create: () => new GoogleAuthProvider(),
  },
  {
    providerId: "twitter.com",
    labelKey: "settings.linked.provider.twitter",
    Icon: XIcon,
    create: () => new TwitterAuthProvider(),
  },
  {
    providerId: "oidc.line",
    labelKey: "settings.linked.provider.line",
    Icon: LineIcon,
    create: () => new OAuthProvider("oidc.line"),
  },
];

const IGNORED_ERROR_CODES = [
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * 連携アカウントの管理モーダル。SNS の追加・解除、メールアドレスの追加・変更・解除を扱う。
 * 最後の1件の解除は API 側でも拒否されるため、UI ではボタンを無効化して理由を示す。
 */
export default function LinkedAccountsModal({ open, onOpenChange }: Props) {
  const { t } = useTranslation();

  return (
    <ResponsiveSheet
      size="lg"
      open={open}
      onOpenChange={onOpenChange}
      icon={<Box as={Link2} h={5} w={5} color="bpim-muted" />}
      title={t("settings.linked.title")}
      description={t("settings.linked.desc")}
    >
      <Box flex={1} overflowY="auto" p={6}>
        <LinkedAccountsList />
      </Box>
    </ResponsiveSheet>
  );
}

/** モーダルが開いている間だけマウントされ、開くたびに最新の連携状態を取得する */
function LinkedAccountsList() {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const { accounts, isLoading, refresh } = useLinkedAccounts();
  const [busyProviderId, setBusyProviderId] = useState<string | null>(null);
  const [emailModal, setEmailModal] = useState<EmailModalMode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const linkedIds = new Set(accounts.map((a) => a.providerId));
  const emailAccount: LinkedAccount | undefined = accounts.find(
    (a) => a.providerId === EMAIL_PROVIDER_ID,
  );
  const isLastMethod = accounts.length <= 1;

  const handleLinkSocial = async (provider: SocialProvider) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    setBusyProviderId(provider.providerId);
    setErrorMessage(null);
    try {
      await linkWithPopup(currentUser, provider.create());
      await refresh();
      toast.success(t("settings.linked.linked"));
    } catch (error: unknown) {
      const code = (error as { code?: string }).code ?? "";
      if (IGNORED_ERROR_CODES.includes(code)) return;
      if (code === "auth/credential-already-in-use") {
        setErrorMessage(t("settings.linked.inUse"));
      } else {
        console.error("Link provider failed:", code);
        setErrorMessage(t("settings.linked.failed"));
      }
    } finally {
      setBusyProviderId(null);
    }
  };

  const handleUnlink = async (providerId: string) => {
    if (!fbUser) return;
    setBusyProviderId(providerId);
    setErrorMessage(null);
    try {
      await unlinkProvider(fbUser, providerId);
      // 連携解除はサーバー側で行われるため、ローカルのユーザー情報を取り直して表示を揃える
      await auth.currentUser?.reload();
      await refresh();
      toast.success(t("settings.linked.unlinked"));
    } catch (error: unknown) {
      const apiStatus = (error as { status?: number }).status;
      setErrorMessage(
        apiStatus && apiStatus < 500 && error instanceof Error
          ? error.message
          : t("settings.linked.failed"),
      );
    } finally {
      setBusyProviderId(null);
    }
  };

  const removeButton = (providerId: string) => (
    <Box
      asChild
      h={8}
      rounded="lg"
      borderColor="bpim-danger"
      px={3}
      fontSize="xs"
      color="bpim-danger"
    >
      <Button
        variant="outline"
        size="sm"
        disabled={isLastMethod || busyProviderId !== null}
        title={isLastMethod ? t("settings.linked.lastMethodHint") : undefined}
        onClick={() => handleUnlink(providerId)}
      >
        {t("settings.linked.remove")}
      </Button>
    </Box>
  );

  return (
    <>
      <Flex direction="col" gap={3}>
        {errorMessage && (
          <Box
            role="alert"
            rounded="lg"
            border
            borderColor="bpim-danger/30"
            bg="bpim-danger/8"
            px={4}
            py={3}
            fontSize="xs"
            fontWeight="bold"
            color="bpim-danger"
          >
            {errorMessage}
          </Box>
        )}
        <Flex
          align="center"
          justify="between"
          gap={4}
          rounded="lg"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2/40"
          px={4}
          py={3}
        >
          <Flex minW={0} direction="col">
            <Flex
              as="span"
              align="center"
              gap={2}
              fontSize="sm"
              fontWeight="bold"
              color="bpim-text"
            >
              <Box as={Mail} h={4} w={4} color="bpim-muted" />
              {t("settings.linked.provider.email")}
            </Flex>
            {emailAccount?.email && (
              <Text truncate fontSize="xs" color="bpim-muted">
                {emailAccount.email}
              </Text>
            )}
          </Flex>
          <Flex shrink={0} align="center" gap={2}>
            {emailAccount ? (
              <>
                <Box
                  asChild
                  h={8}
                  rounded="lg"
                  borderColor="bpim-primary"
                  px={3}
                  fontSize="xs"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busyProviderId !== null}
                    onClick={() => setEmailModal("change")}
                  >
                    {t("settings.linked.change")}
                  </Button>
                </Box>
                {removeButton(EMAIL_PROVIDER_ID)}
              </>
            ) : (
              <Box
                asChild
                h={8}
                rounded="lg"
                borderColor="bpim-primary"
                px={3}
                fontSize="xs"
              >
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isLoading || !fbUser}
                  onClick={() => setEmailModal("link")}
                >
                  {t("settings.linked.add")}
                </Button>
              </Box>
            )}
          </Flex>
        </Flex>

        {SOCIAL_PROVIDERS.map((provider) => {
          const isLinked = linkedIds.has(provider.providerId);
          return (
            <Flex
              key={provider.providerId}
              align="center"
              justify="between"
              gap={4}
              rounded="lg"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/40"
              px={4}
              py={3}
            >
              <Flex
                as="span"
                align="center"
                gap={2}
                fontSize="sm"
                fontWeight="bold"
                color="bpim-text"
              >
                <Box asChild h={4} w={4} color="bpim-muted">
                  <provider.Icon />
                </Box>
                {t(provider.labelKey)}
              </Flex>
              <Flex shrink={0} align="center" gap={2}>
                {isLinked ? (
                  removeButton(provider.providerId)
                ) : (
                  <Box
                    asChild
                    h={8}
                    rounded="lg"
                    borderColor="bpim-primary"
                    px={3}
                    fontSize="xs"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isLoading || busyProviderId !== null}
                      onClick={() => handleLinkSocial(provider)}
                    >
                      {t("settings.linked.add")}
                    </Button>
                  </Box>
                )}
              </Flex>
            </Flex>
          );
        })}

        <Flex
          direction="col"
          gap={2}
          rounded="lg"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2/40"
          px={4}
          py={3}
        >
          <Flex align="center" gap={2} color="bpim-primary">
            <Box as={ShieldCheck} h={4} w={4} />
            <Text fontSize="sm" fontWeight="bold">
              {t("settings.linked.security.title")}
            </Text>
          </Flex>
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t("settings.linked.security.body")}
          </Text>
          <Flex wrap="wrap" gapX={4} gapY={1} fontSize="xs">
            <Box
              asChild
              underline
              underlineOffset={2}
              color="bpim-muted"
              _hover={{ color: "bpim-text" }}
            >
              <Link
                href="https://app.notion.com/p/3289989ca87a80dd9a57de3c63c71e50"
                target="_blank"
              >
                {t("settings.linked.security.terms")}
              </Link>
            </Box>
            <Box
              asChild
              underline
              underlineOffset={2}
              color="bpim-muted"
              _hover={{ color: "bpim-text" }}
            >
              <Link
                href="https://app.notion.com/p/3289989ca87a80b9b020edb6cb664261"
                target="_blank"
              >
                {t("settings.linked.security.privacy")}
              </Link>
            </Box>
          </Flex>
        </Flex>
      </Flex>

      {emailModal && (
        <EmailLoginModal
          open
          mode={emailModal}
          onOpenChange={(open) => {
            if (!open) setEmailModal(null);
          }}
        />
      )}
    </>
  );
}
