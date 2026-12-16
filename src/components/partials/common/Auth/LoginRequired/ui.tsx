import LoginPageBody from "@/components/partials/common/Auth/LoginPageBody";
import { LockIcon } from "lucide-react";
import { LoginButtons } from "@/components/partials/common/Auth/Buttons";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
      <Flex
        position="relative"
        direction="col"
        align="center"
        overflow="hidden"
        rounded="xl"
        border
        borderColor="bpim-border"
        bg="bpim-bg"
        p={8}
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
          fontSize="[120px]"
          color="bpim-text/5"
          aria-hidden="true"
        />

        <Flex position="relative" z={10} direction="col" align="center" gap={6}>
          <Flex
            h={16}
            w={16}
            align="center"
            justify="center"
            rounded="full"
            border
            borderColor="blue-500/20"
            bg="bpim-primary/10"
            color="bpim-primary"
          >
            <LockIcon size={32} />
          </Flex>

          <Flex direction="col" gap={1}>
            <Text as="h3" fontSize="lg" fontWeight="bold" color="bpim-text">
              {t(titleKey)}
            </Text>
            <Text as="p" maxW={70} fontSize="sm" color="bpim-muted">
              {t(descKey)}
            </Text>
          </Flex>

          <Box w="full" minW={70}>
            <LoginButtons onSuccess={onSuccess} />
          </Box>
        </Flex>
      </Flex>
    );
  }
  return (
    <Box
      rounded="2xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg"
      p={6}
      shadow="xl"
      className={className}
    >
      <Flex
        mb={5}
        align="start"
        gap={3}
        rounded="xl"
        border
        borderColor="bpim-primary/30"
        bg="bpim-primary/8"
        px={4}
        py={3}
        color="bpim-primary"
      >
        <Box as={LockIcon} mt={0.5} h={4} w={4} shrink={0} />
        <Text fontSize="sm" fontWeight="bold">
          {t("auth.loginRequired")}
        </Text>
      </Flex>
      <LoginPageBody />
    </Box>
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
      p={4}
    >
      <Box asChild w="full" maxW="sm">
        <LoginRequiredCard />
      </Box>
    </Flex>
  );
};
