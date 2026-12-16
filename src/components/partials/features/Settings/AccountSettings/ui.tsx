import { useState } from "react";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import { Button } from "@/components/ui/button";
import { Settings2, User } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";

export default function AccountSettingsUi() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  return (
    <SettingRow
      icon={User}
      title={t("settings.profile.title")}
      description={t("settings.profile.desc")}
    >
      <Box asChild w={{ base: "full", md: "auto" }} gap={2}>
        <Button variant="outline" onClick={() => setIsOpen(true)}>
          <Box as={Settings2} h={4} w={4} />
          {t("common.open")}
        </Button>
      </Box>
      <AccountSettings isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </SettingRow>
  );
}
