"use client";

import { useState } from "react";
import { ChevronLeft, LockIcon, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRememberedAccounts } from "@/hooks/auth/useRememberedAccounts";
import { authActions } from "@/lib/firebase/auth";
import { useTranslation } from "@/hooks/common/useTranslation";
import { RememberedAccount } from "@/types/auth/rememberedAccount";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Stack gap="none" padding="xs">
      <Button
        variant="unstyled"
        onClick={onBack}
        textSize="xs"
        foreground="muted"
        hoverBackground="overlay-base"
        display="flex"
        align="center"
        gap="xs"
        paddingX="lg"
        paddingY="sm"
        weight="bold"
      >
        <ChevronLeft className="h-3 w-3" />
        {t("common.back")}
      </Button>

      <Stack maxHeight="60" gap="micro" scrollable paddingY="xs">
        {accounts.length === 0 && (
          <Text paddingX="lg" paddingY="md" as="p" variant="field-hint">
            {t("nav.noRememberedAccounts")}
          </Text>
        )}
        {accounts.map((account) => {
          const isCurrent = account.uid === currentUid;
          return (
            <Inline
              key={account.uid}
              hoverBackground="overlay-base"
              group
              gap="xs"
              align="center"
              radius="md"
              paddingX="md"
              paddingY="sm"
            >
              <Button
                variant="unstyled"
                onClick={() => handleSwitch(account)}
                disabled={isCurrent || switchingUid !== null}
                display="flex"
                grow
                align="center"
                gap="md"
                textAlign="left"
              >
                <Avatar className="h-6 w-6 shrink-0">
                  <AvatarImage
                    src={account.avatarUrl}
                    alt={account.displayName}
                  />
                  <AvatarFallback className="bg-bpim-overlay text-[10px] text-bpim-text">
                    {account.displayName.slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <Text grow variant="inherit" size="xs" color="text" truncate>
                  {account.displayName}
                  {isCurrent && (
                    <Text variant="caption" marginStart="xs">
                      ({t("nav.currentAccount")})
                    </Text>
                  )}
                </Text>
                {!account.isPublic && (
                  <LockIcon className="h-3 w-3 shrink-0 text-bpim-muted" />
                )}
              </Button>
              <Button
                variant="unstyled"
                onClick={() => handleRemove(account)}
                aria-label={t("common.delete")}
                foreground="muted"
                hoverBackground="danger-soft"
                hoverForeground="danger"
                noShrink
                padding="micro"
                opacity={0}
                transition="opacity"
                groupHoverOpacity={100}
              >
                <X className="h-3 w-3" />
              </Button>
            </Inline>
          );
        })}
      </Stack>

      <Button

        variant="unstyled"
        onClick={onRequestAddAccount}
        textSize="xs"
        foreground="primary"
        hoverBackground="primary-soft"
        display="flex"
        align="center"
        gap="sm"
        paddingX="lg"
        paddingY="sm"
        weight="bold"
      >
        <Plus className="h-3 w-3" />
        {t("nav.addAccount")}
      </Button>
    </Stack>
  );
};

export default AccountSwitcher;
