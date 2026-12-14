"use client";

import type { ReactNode } from "react";
import dayjs from "@/lib/dayjs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

/** 閲覧権限の管理モーダルの1行（アバター・名前・補足の日時・操作ボタン） */
export const PermissionRow = ({
  name,
  image,
  date,
  actions,
}: {
  name: string;
  image: string | null;
  /** 申請日時または承認日時 */
  date: string;
  actions: ReactNode;
}) => (
  <Inline
    borderSide="bottom"
    lastChildBorderBottom="none"
    gap="lg"
    align="center"
    border="default"
    padding="lg"
  >
    <Avatar className="h-9 w-9 shrink-0 border border-bpim-border">
      <AvatarImage src={image ?? ""} alt={name} />
      <AvatarFallback>{name.slice(0, 2)}</AvatarFallback>
    </Avatar>
    <Stack gap="micro" minWidth="0" grow>
      <Text variant="strong" truncate>
        {name}
      </Text>
      <Text variant="caption">{dayjs(date).fromNow()}</Text>
    </Stack>
    <Inline gap="md" align="stretch" noShrink>
      {actions}
    </Inline>
  </Inline>
);
