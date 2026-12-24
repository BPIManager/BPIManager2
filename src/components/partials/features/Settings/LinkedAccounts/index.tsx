"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import LinkedAccountsModal from "@/components/partials/modal/LinkedAccounts";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";

/**
 * 設定画面の「連携アカウント」入口。一覧と操作は管理モーダルに置く。
 */
export default function LinkedAccountsUi() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SettingRow
      icon={Link2}
      title={t("settings.linked.title")}
      description={t("settings.linked.desc")}
    >
      <Box asChild shrink={0}>
        <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
          {t("common.manage")}
        </Button>
      </Box>

      <LinkedAccountsModal open={isOpen} onOpenChange={setIsOpen} />
    </SettingRow>
  );
}
