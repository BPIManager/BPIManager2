"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import LinkedAccountsModal from "@/components/partials/modal/LinkedAccounts";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

/**
 * 設定画面の「連携アカウント」入口。一覧と操作は管理モーダルに置く。
 */
export default function LinkedAccountsUi() {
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
          <Link2 className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("settings.linked.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("settings.linked.desc")}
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

      <LinkedAccountsModal open={isOpen} onOpenChange={setIsOpen} />
    </Stack>
  );
}
