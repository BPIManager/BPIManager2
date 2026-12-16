"use client";

import type { ReactNode } from "react";
import dayjs from "@/lib/dayjs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
  <Surface display="flex" variant="divided" padding="md" align="center" gap={3}>
    <Box asChild h={9} w={9} shrink={0}>
      <Avatar frame="bordered">
        <AvatarImage src={image ?? ""} alt={name} />
        <AvatarFallback>{name.slice(0, 2)}</AvatarFallback>
      </Avatar>
    </Box>
    <Flex minW={0} flex={1} direction="col" gap={0.5}>
      <Text truncate textStyle="heading" tone="default">
        {name}
      </Text>
      <Text textStyle="caption" tone="muted">
        {dayjs(date).fromNow()}
      </Text>
    </Flex>
    <Flex shrink={0} gap={2}>
      {actions}
    </Flex>
  </Surface>
);
