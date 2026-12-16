"use client";

import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { NotificationItem as NotificationItemType } from "@/types/users/notifications";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const NotificationItem = ({ n }: { n: NotificationItemType }) => {
  const { t } = useTranslation();
  const isOvertaken = n.type === "overtaken";
  const isFollowApproved = n.type === "followApproved";
  const diff = (n.rivalScore || 0) - (n.myScore || 0);

  return (
    <Box asChild display="block">
      <Link href={`/users/${n.senderId}`}>
        <Flex
          align="center"
          gap={3}
          p={3}
          transition="colors"
          borderB
          borderColor="bpim-border"
          _hover={{ bg: "bpim-overlay/50" }}
          _last={{ borderB: 0 }}
        >
          <Box asChild h={9} w={9} border borderColor="bpim-border">
            <Avatar>
              <AvatarImage src={n.senderImage ?? ""} alt={n.senderName} />
              <AvatarFallback>{n.senderName.slice(0, 2)}</AvatarFallback>
            </Avatar>
          </Box>

          <Flex flex={1} direction="col" gap={0.5} minW={0}>
            <Text fontSize="2xs" color="bpim-muted">
              {dayjs(n.timestamp).fromNow()}
            </Text>

            <Box fontSize="sm" color="bpim-text" leading="snug">
              <Text fontWeight="bold" color="bpim-text">
                {n.senderName}
              </Text>
              {isOvertaken ? (
                <>
                  {t("notifications.overtaken.pre")}
                  <Text fontWeight="bold" color="bpim-primary">
                    {n.songTitle}[
                    {(n.songDifficulty || "").charAt(0).toUpperCase()}]
                  </Text>
                  {t("notifications.overtaken.post")}
                  <Flex
                    mt={1}
                    align="center"
                    gap={2}
                    fontSize="xs"
                    color="bpim-primary/80"
                  >
                    <span>
                      {t("notifications.myScore")}
                      {n.myScore || 0}
                    </span>
                    <span>
                      {t("notifications.rivalScore")}
                      {n.rivalScore || 0}
                    </span>
                    <Box
                      asChild
                      h={4}
                      px={1.5}
                      fontSize="2xs"
                      fontWeight="bold"
                    >
                      <Badge variant="destructive">-{diff}</Badge>
                    </Box>
                  </Flex>
                </>
              ) : isFollowApproved ? (
                t("notifications.followApproved.msg")
              ) : (
                t("notifications.follow.msg")
              )}
            </Box>
          </Flex>
        </Flex>
      </Link>
    </Box>
  );
};

export default NotificationItem;
