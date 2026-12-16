import LoginPageBody from "@/components/partials/common/Auth/LoginPageBody";
import { LockIcon } from "lucide-react";
import { LoginButtons } from "@/components/partials/common/Auth/Buttons";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Surface
        display="flex"
        variant="sunken"
        padding="xl"
        position="relative"
        direction="col"
        align="center"
        overflow="hidden"
        textAlign="center"
        className={className}
      >
        <Box
          as={LockIcon}
          pointerEvents="none"
          position="absolute"
          right={-2}
          top={-2}
          rotate={12}
          textStyle="hero"
          tone="subtle"
          aria-hidden="true"
        />

        <Flex position="relative" z={10} direction="col" align="center" gap={6}>
          <Surface
            display="flex"
            variant="accent"
            shape="pill"
            h={16}
            w={16}
            align="center"
            justify="center"
            tone="primary"
          >
            <LockIcon size={32} />
          </Surface>

          <Flex direction="col" gap={1}>
            <Text as="h3" textStyle="title" tone="default">
              {t(titleKey)}
            </Text>
            <Text as="p" maxW={70} textStyle="lead" tone="muted">
              {t(descKey)}
            </Text>
          </Flex>

          <Box w="full" minW={70}>
            <LoginButtons onSuccess={onSuccess} />
          </Box>
        </Flex>
      </Surface>
    );
  }
  return (
    <Surface
      display="flex"
      variant="floating"
      padding="xl"
      direction="col"
      gap={4}
      className={className}
    >
      <Surface
        display="flex"
        variant="accent"
        padding="lg"
        align="start"
        gap={3}
        tone="primary"
      >
        <Box as={LockIcon} mt={0.5} h={4} w={4} shrink={0} />
        <Text textStyle="heading">{t("auth.loginRequired")}</Text>
      </Surface>
      <LoginPageBody />
    </Surface>
  );
};

export const LoginRequiredBox = () => {
  return (
    <Flex
      position="absolute"
      inset={0}
      z={50}
      align="center"
      justify="center"
      overflowY="auto"
      pad="lg"
    >
      <Box asChild w="full" maxW="sm">
        <LoginRequiredCard />
      </Box>
    </Flex>
  );
};
