"use client";

import { useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayoutSettingsModal from "@/components/partials/common/DashBoard/LayoutSettings";
import { useLayoutConfig } from "@/hooks/dashboard/useLayoutConfig";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export default function LayoutSettingsUi() {
  const [isOpen, setIsOpen] = useState(false);
  const { config, updateConfig } = useLayoutConfig();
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
          <LayoutDashboard className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("settings.layout.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("settings.layout.desc")}
        </Text>
      </Stack>
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        gap="md"
        responsiveWidth="md"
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
    </Stack>
  );
}
