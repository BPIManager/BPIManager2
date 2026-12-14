"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import OAuthClientModal from "@/components/partials/modal/OAuthClient";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

/**
 * 設定画面の「MCP接続（OAuth）」入口。発行・再発行・削除の操作は管理モーダルに置く。
 */
export default function OAuthClientUi() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Stack
      gap="3xl"
      radius="card"
      border="default"
      surface="background"
      padding="3xl"
      rowAt="md"
      rowAlign="center"
      rowJustify="between"
    >
      <Stack gap="xs">
        <Inline foreground="primary" gap="md" align="center">
          <KeyRound className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("settings.oauthClient.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("settings.oauthClient.desc")}
        </Text>
      </Stack>
      <Button
        noShrink
        paddingX="3xl"
        onClick={() => setIsOpen(true)}
        size="lg"
        weight="bold"
      >
        {t("common.manage")}
      </Button>

      <OAuthClientModal open={isOpen} onOpenChange={setIsOpen} />
    </Stack>
  );
}
