import RoleWatermark from "@/components/ui/complex/user/role-watermark/role-watermark";
import Link from "next/link";
import { LockIcon } from "lucide-react";
import { LoginButtons } from "@/components/partials/common/Auth/Buttons";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

type LoginRequiredCardProps = {
  className?: string;
  /** ダイアログの中に出す。外側の枠が幅を決めるので、カードは広がるだけにする */
  isModal?: boolean;
  variant?: "loginRequired" | "addAccount";
  /** サインイン成功時に呼び出す */
  onSuccess?: () => void;
};

const TEXT = {
  loginRequired: {
    title: "auth.loginRequiredTitle",
    desc: "auth.loginRequiredModal",
  },
  addAccount: { title: "auth.addAccountTitle", desc: "auth.addAccountDesc" },
} as const;

const LoginCard = ({
  className,
  isModal,
  variant = "loginRequired",
  onSuccess,
}: LoginRequiredCardProps) => {
  const { t } = useTranslation();
  const text = TEXT[variant];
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
      <RoleWatermark icon={LockIcon} color="text-bpim-subtle" size="tilted" />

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
            {t(text.title)}
          </Text>
          <Text as="p" maxW={70} textStyle="lead" tone="muted">
            {t(text.desc)}
          </Text>
        </Flex>

        <Box w="full" minW={70}>
          <LoginButtons onSuccess={onSuccess} />
        </Box>

        {!isModal && (
          <TextLink asChild>
            <Link href="/">{t("login.toFeatures")}</Link>
          </TextLink>
        )}
      </Flex>
    </Surface>
  );
};

export const LoginRequiredCard = (props: LoginRequiredCardProps) =>
  props.isModal ? (
    <LoginCard {...props} />
  ) : (
    <Box mx="auto" w="full" maxW="md" pad="sm">
      <LoginCard {...props} />
    </Box>
  );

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
