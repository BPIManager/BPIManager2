import { useState } from "react";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import { Button } from "@/components/ui/button";
import { Settings2, User } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/setting-row";

export default function AccountSettingsUi() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  return (
    <SettingRow
      icon={User}
      title={t("settings.profile.title")}
      description={t("settings.profile.desc")}
    >
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="w-full md:w-auto gap-2"
      >
        <Settings2 className="h-4 w-4" />
        {t("common.open")}
      </Button>
      <AccountSettings isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </SettingRow>
  );
}
