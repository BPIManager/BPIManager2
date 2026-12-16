"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import OAuthClientModal from "@/components/partials/modal/OAuthClient";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/setting-row";

/**
 * 設定画面の「MCP接続（OAuth）」入口。発行・再発行・削除の操作は管理モーダルに置く。
 */
export default function OAuthClientUi() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SettingRow
      icon={KeyRound}
      title={t("settings.oauthClient.title")}
      description={t("settings.oauthClient.desc")}
    >
      <Button className="h-9 shrink-0 rounded-lg px-6 font-bold" onClick={() => setIsOpen(true)}>
        {t("common.manage")}
      </Button>

      <OAuthClientModal open={isOpen} onOpenChange={setIsOpen} />
    </SettingRow>
  );
}
