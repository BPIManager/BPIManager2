"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import OAuthClientModal from "@/components/partials/modal/OAuthClient";
import { useTranslation } from "@/hooks/common/useTranslation";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";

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
      <Box asChild h={9} shrink={0} rounded="lg" px={6} textStyle="strong">
        <Button onClick={() => setIsOpen(true)}>{t("common.manage")}</Button>
      </Box>

      <OAuthClientModal open={isOpen} onOpenChange={setIsOpen} />
    </SettingRow>
  );
}
