import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLoginDialog } from "@/hooks/common/useLoginDialog";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

interface LoginRequiredTabContentProps {
  feature: string;
}

function LoginRequiredTabContent({ feature }: LoginRequiredTabContentProps) {
  const { isOpen, open, close } = useLoginDialog();

  return (
    <Stack
      background="surface-soft"
      gap="xl"
      align="center"
      radius="card"
      border="default"
      padding="5xl"
      textAlign="center"
      marginTop="xl"
    >
      <Lock className="h-8 w-8 text-bpim-muted opacity-40" />
      <Stack gap="xs">
        <Text as="p" variant="strong">
          ログインして全機能を使おう
        </Text>
        <Text as="p" variant="supporting">
          {feature}を利用するにはBPIMアカウントへのログインが必要です
        </Text>
      </Stack>
      <Button onClick={open} variant="primary" size="sm" weight="bold">
        ログインする
      </Button>
      <LoginDialog isOpen={isOpen} onClose={close} />
    </Stack>
  );
}

export default LoginRequiredTabContent;
