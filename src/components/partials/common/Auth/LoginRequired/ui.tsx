import LoginPageBody from "@/components/partials/common/Auth/LoginPageBody";
import { cn } from "@/lib/utils";
import { LockIcon } from "lucide-react";
import { LoginButtons } from "@/components/partials/common/Auth/Buttons";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export const LoginRequiredCard = ({
  className,
  isModal,
  variant = "loginRequired",
  onSuccess,
}: {
  className?: string;
  isModal?: boolean;
  variant?: "loginRequired" | "addAccount";
  /** サインイン成功時に呼び出す（isModalのときのみ意味を持つ） */
  onSuccess?: () => void;
}) => {
  const { t } = useTranslation();
  if (isModal) {
    const titleKey =
      variant === "addAccount"
        ? "auth.addAccountTitle"
        : "auth.loginRequiredTitle";
    const descKey =
      variant === "addAccount"
        ? "auth.addAccountDesc"
        : "auth.loginRequiredModal";
    return (
      <div
        className={cn(
          "relative flex flex-col items-center overflow-hidden rounded-xl border border-bpim-border bg-bpim-bg p-8 text-center",
          className,
        )}
      >
        <LockIcon
          className="pointer-events-none absolute -right-2 -top-2 rotate-12 text-[120px] text-bpim-text/5"
          aria-hidden="true"
        />

        <Stack position="relative" zIndex="10" gap="3xl" align="center">
          <Inline
            height="16"
            width="16"
            borderColor="blue-soft"
            background="primary-soft"
            foreground="primary"
            gap="none"
            align="center"
            justify="center"
            radius="full"
            border="default"
          >
            <LockIcon size={32} />
          </Inline>

          <Stack gap="xs">
            <Text
              variant="inherit"
              as="h3"
              size="lg"
              weight="bold"
              color="text"
            >
              {t(titleKey)}
            </Text>
            <Text className="max-w-70" as="p" variant="muted">
              {t(descKey)}
            </Text>
          </Stack>

          <div className="w-full min-w-70">
            <LoginButtons onSuccess={onSuccess} />
          </div>
        </Stack>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "rounded-2xl border border-bpim-border bg-bpim-bg p-6 shadow-xl",
        className,
      )}
    >
      <Inline
        borderColor="primary-soft"
        background="primary-subtle"
        foreground="primary"
        gap="lg"
        align="start"
        radius="card"
        border="default"
        paddingX="xl"
        paddingY="lg"
        marginBottom="2xl"
      >
        <LockIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <Text variant="inherit" size="sm" weight="bold">
          {t("auth.loginRequired")}
        </Text>
      </Inline>
      <LoginPageBody />
    </div>
  );
};

export const LoginRequiredBox = () => {
  return (
    <Inline
      position="absolute"
      inset="0"
      zIndex="50"
      overflowY="auto"
      gap="none"
      align="center"
      justify="center"
      padding="xl"
    >
      <LoginRequiredCard className="w-full max-w-sm" />
    </Inline>
  );
};
