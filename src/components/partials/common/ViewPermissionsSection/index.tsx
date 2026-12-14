"use client";

import { useState } from "react";
import type { ComponentProps } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import ViewPermissionsModal from "@/components/partials/modal/ViewPermissions";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

/**
 * 「閲覧権限の管理」の説明つきセクション（タイトル・説明・管理ボタン）。ボタンで管理モーダルを開く。
 * 設定ページとプロフィール設定モーダルの両方で使う。非公開アカウントのときだけ呼び出し元が表示する。
 *
 * @param surface - 外枠の背景トークン
 * @param padding - 外枠の余白スケール
 */
export default function ViewPermissionsSection({
  surface,
  padding,
  radius,
  border,
}: Pick<
  ComponentProps<typeof Stack>,
  "surface" | "padding" | "radius" | "border"
>) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Stack
      gap="xl"
      rowAt="md"
      rowAlign="center"
      rowJustify="between"
      surface={surface}
      padding={padding}
      radius={radius}
      border={border}
    >
      <Stack gap="xs">
        <Inline foreground="primary" gap="md" align="center">
          <ShieldCheck className="h-4 w-4" />
          <Text variant="inherit" weight="bold">
            {t("viewPermissions.title")}
          </Text>
        </Inline>
        <Text as="p" variant="muted">
          {t("viewPermissions.section.desc")}
        </Text>
      </Stack>
      <Button
        type="button"
        noShrink
        paddingX="3xl"
        onClick={() => setIsOpen(true)}
        size="lg"
        weight="bold"
      >
        {t("common.manage")}
      </Button>

      <ViewPermissionsModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Stack>
  );
}
