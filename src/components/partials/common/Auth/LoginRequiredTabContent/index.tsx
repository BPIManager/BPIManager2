import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLoginDialog } from "@/hooks/common/useLoginDialog";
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

  return (
    <Surface
      display="flex"
      padding="xl"
      mt={4}
      direction="col"
      align="center"
      gap={4}
      textAlign="center"
    >
      <Box as={Lock} h={8} w={8} tone="muted" opacity={40} />
      <Flex direction="col" gap={1}>
        <Text as="p" textStyle="heading" tone="default">
          ログインして全機能を使おう
        </Text>
        <Text as="p" textStyle="body" tone="muted">
          {feature}を利用するにはBPIMアカウントへのログインが必要です
        </Text>
      </Flex>
      <Box asChild textStyle="strong" tone="inverse">
        <Button shape="pill" onClick={open} size="sm">
          ログインする
        </Button>
      </Box>
      <LoginDialog isOpen={isOpen} onClose={close} />
    </Surface>
  );
}

export default LoginRequiredTabContent;
