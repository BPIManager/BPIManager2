"use client";

import type { ReactNode } from "react";
import dayjs from "@/lib/dayjs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
  <Flex
    align="center"
    gap={3}
    borderB
    borderColor="bpim-border"
    p={3}
    _last={{ borderB: 0 }}
  >
    <Box asChild h={9} w={9} shrink={0} border borderColor="bpim-border">
      <Avatar>
        <AvatarImage src={image ?? ""} alt={name} />
        <AvatarFallback>{name.slice(0, 2)}</AvatarFallback>
      </Avatar>
    </Box>
    <Flex minW={0} flex={1} direction="col" gap={0.5}>
      <Text truncate fontSize="sm" fontWeight="bold" color="bpim-text">
        {name}
      </Text>
      <Text fontSize="2xs" color="bpim-muted">
        {dayjs(date).fromNow()}
      </Text>
    </Flex>
    <Flex shrink={0} gap={2}>
      {actions}
    </Flex>
  </Flex>
);
