"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import ViewPermissionsModal from "@/components/partials/modal/ViewPermissions";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/**
 * 「閲覧権限の管理」の説明つきセクション（タイトル・説明・管理ボタン）。ボタンで管理モーダルを開く。
 * 設定ページとプロフィール設定モーダルの両方で使う。非公開アカウントのときだけ呼び出し元が表示する。
 *
 * @param className - 外枠のスタイル（設置場所ごとの見た目に合わせる）
 */
export default function ViewPermissionsSection({
  className,
}: {
  className?: string;
}) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Flex
      direction={{ base: "col", md: "row" }}
      gap={4}
      align={{ md: "center" }}
      justify={{ md: "between" }}
      className={className}
    >
      <Flex direction="col" gap={1}>
        <Flex align="center" gap={2} color="bpim-primary">
          <Box as={ShieldCheck} h={4} w={4} />
          <Text fontWeight="bold">{t("viewPermissions.title")}</Text>
        </Flex>
        <Text as="p" fontSize="sm" color="bpim-muted">
          {t("viewPermissions.section.desc")}
        </Text>
      </Flex>
      <Box asChild h={9} shrink={0} rounded="lg" px={6} fontWeight="bold">
        <Button type="button" onClick={() => setIsOpen(true)}>
          {t("common.manage")}
        </Button>
      </Box>

      <ViewPermissionsModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Flex>
  );
}
