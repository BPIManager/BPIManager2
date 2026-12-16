"use client";

import { useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayoutSettingsModal from "@/components/partials/common/DashBoard/LayoutSettings";
import { useLayoutConfig } from "@/hooks/dashboard/useLayoutConfig";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";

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
      <Box asChild w={{ base: "full", md: "auto" }} gap={2}>
        <Button variant="outline" onClick={() => setIsOpen(true)}>
          <Box as={LayoutDashboard} h={4} w={4} />
          {t("settings.layout.edit")}
        </Button>
      </Box>
      <DashboardLayoutSettingsModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        config={config}
        onSave={updateConfig}
      />
    </SettingRow>
  );
}
