"use client";

import { useState } from "react";
import { ChevronLeft, LockIcon, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRememberedAccounts } from "@/hooks/auth/useRememberedAccounts";
import { authActions } from "@/lib/firebase/auth";
import { useTranslation } from "@/hooks/common/useTranslation";
import { RememberedAccount } from "@/types/auth/rememberedAccount";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const PROVIDER_REAUTH: Record<
  RememberedAccount["provider"],
  (loginHint?: string) => Promise<unknown>
> = {
  "google.com": (loginHint) => authActions.signInWithGoogle(loginHint),
  "twitter.com": () => authActions.signInWithTwitter(),
  "oidc.line": (loginHint) => authActions.signInWithLINE(loginHint),
};

interface Props {
  currentUid?: string;
  onBack: () => void;
  onRequestAddAccount: () => void;
  onSwitched: () => void;
}

const AccountSwitcher = ({
  currentUid,
  onBack,
  onRequestAddAccount,
  onSwitched,
}: Props) => {
  const { t } = useTranslation();
  const { accounts, removeAccount } = useRememberedAccounts();
  const [switchingUid, setSwitchingUid] = useState<string | null>(null);

  const handleSwitch = async (account: RememberedAccount) => {
    if (account.uid === currentUid || switchingUid) return;
    setSwitchingUid(account.uid);
    try {
      await PROVIDER_REAUTH[account.provider](account.email);
      onSwitched();
    } catch {
      toast.error(t("nav.switchAccountFailed"));
    } finally {
      setSwitchingUid(null);
    }
  };

  const handleRemove = (account: RememberedAccount) => {
    removeAccount(account.uid);
    // 現在ログイン中のアカウントを一覧から削除した場合、記憶からは消えたのに
    // ログイン状態だけ残るのは不整合なためサインアウトする
    if (account.uid === currentUid) {
      authActions.logout();
      onSwitched();
    }
  };

  return (
    <Flex direction="col" p={1}>
      <Flex
        as="button"
        onClick={onBack}
        align="center"
        gap={1}
        rounded="md"
        px={3}
        py={1.5}
        fontSize="xs"
        fontWeight="bold"
        color="bpim-muted"
        _hover={{ bg: "bpim-overlay" }}
      >
        <Box as={ChevronLeft} h={3} w={3} />
        {t("common.back")}
      </Flex>

      <Flex maxH={60} direction="col" gap={0.5} overflowY="auto" py={1}>
        {accounts.length === 0 && (
          <Text as="p" px={3} py={2} fontSize="xs" color="bpim-muted">
            {t("nav.noRememberedAccounts")}
          </Text>
        )}
        {accounts.map((account) => {
          const isCurrent = account.uid === currentUid;
          return (
            <Flex
              key={account.uid}
              group
              align="center"
              gap={1}
              rounded="md"
              px={2}
              py={1.5}
              _hover={{ bg: "bpim-overlay" }}
            >
              <Flex
                as="button"
                onClick={() => handleSwitch(account)}
                disabled={isCurrent || switchingUid !== null}
                flex={1}
                align="center"
                gap={2}
                textAlign="left"
                _disabled={{ opacity: 50 }}
              >
                <Box asChild h={6} w={6} shrink={0}>
                  <Avatar>
                    <AvatarImage
                      src={account.avatarUrl}
                      alt={account.displayName}
                    />
                    <Box
                      asChild
                      bg="bpim-overlay"
                      fontSize="2xs"
                      color="bpim-text"
                    >
                      <AvatarFallback>
                        {account.displayName.slice(0, 2)}
                      </AvatarFallback>
                    </Box>
                  </Avatar>
                </Box>
                <Text flex={1} truncate fontSize="xs" color="bpim-text">
                  {account.displayName}
                  {isCurrent && (
                    <Text ml={1} fontSize="2xs" color="bpim-muted">
                      ({t("nav.currentAccount")})
                    </Text>
                  )}
                </Text>
                {!account.isPublic && (
                  <Box
                    as={LockIcon}
                    h={3}
                    w={3}
                    shrink={0}
                    color="bpim-muted"
                  />
                )}
              </Flex>
              <Box
                as="button"
                onClick={() => handleRemove(account)}
                aria-label={t("common.delete")}
                shrink={0}
                rounded
                p={0.5}
                color="bpim-muted"
                opacity={0}
                transition="opacity"
                _hover={{ bg: "bpim-danger/10", color: "bpim-danger" }}
                _groupHover={{ opacity: 100 }}
              >
                <Box as={X} h={3} w={3} />
              </Box>
            </Flex>
          );
        })}
      </Flex>

      <Flex
        as="button"
        onClick={onRequestAddAccount}
        align="center"
        gap={1.5}
        rounded="md"
        px={3}
        py={1.5}
        fontSize="xs"
        fontWeight="bold"
        color="bpim-primary"
        _hover={{ bg: "bpim-primary/10" }}
      >
        <Box as={Plus} h={3} w={3} />
        {t("nav.addAccount")}
      </Flex>
    </Flex>
  );
};

export default AccountSwitcher;
