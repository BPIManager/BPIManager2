import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLoginDialog } from "@/hooks/common/useLoginDialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface LoginRequiredTabContentProps {
  feature: string;
}

function LoginRequiredTabContent({ feature }: LoginRequiredTabContentProps) {
  const { isOpen, open, close } = useLoginDialog();
  const { t, tFormat } = useTranslation();

  return (
    <Surface
      display="flex"
      padding="xl"
      direction="col"
      align="center"
      gap={4}
      textAlign="center"
    >
      <Box as={Lock} h={8} w={8} tone="muted" dim="strong" />
      <Flex direction="col" gap={1}>
        <Text as="p" textStyle="heading" tone="default">
          {t("songDetail.loginRequired.title")}
        </Text>
        <Text as="p" textStyle="body" tone="muted">
          {tFormat("songDetail.loginRequired.desc", { feature })}
        </Text>
      </Flex>
      <Box asChild textStyle="strong" tone="inverse">
        <Button shape="pill" onClick={open} size="sm">
          {t("songDetail.loginRequired.button")}
        </Button>
      </Box>
      <LoginDialog isOpen={isOpen} onClose={close} />
    </Surface>
  );
}

export default LoginRequiredTabContent;
