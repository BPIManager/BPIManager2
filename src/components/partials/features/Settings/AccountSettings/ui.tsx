import { useState } from "react";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import { Button } from "@/components/ui/button";
import { Settings2, User } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export default function AccountSettingsUi() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  return (
    <Stack
      gap="3xl"
      radius="card"
      border="default"
      surface="background"
      padding="3xl"
      marginTop="xl"
      rowAt="md"
      rowAlign="center"
      rowJustify="between"
    >
      <Stack gap="xs">
        <Inline foreground="primary" gap="md" align="center">
          <User className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("settings.profile.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("settings.profile.desc")}
        </Text>
      </Stack>
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        gap="md"
        responsiveWidth="md"
      >
        <Settings2 className="h-4 w-4" />
        {t("common.open")}
      </Button>
      <AccountSettings isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Stack>
  );
}
