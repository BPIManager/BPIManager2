"use client";

import { useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayoutSettingsModal from "@/components/partials/common/DashBoard/LayoutSettings";
import { useLayoutConfig } from "@/hooks/dashboard/useLayoutConfig";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/setting-row";

export default function LayoutSettingsUi() {
  const [isOpen, setIsOpen] = useState(false);
  const { config, updateConfig } = useLayoutConfig();
  const { t } = useTranslation();

  return (
    <SettingRow
      icon={LayoutDashboard}
      title={t("settings.layout.title")}
      description={t("settings.layout.desc")}
    >
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="w-full md:w-auto gap-2"
      >
        <LayoutDashboard className="h-4 w-4" />
        {t("settings.layout.edit")}
      </Button>
      <DashboardLayoutSettingsModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        config={config}
        onSave={updateConfig}
      />
    </SettingRow>
  );
}
