"use client";

import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { NotificationItem as NotificationItemType } from "@/types/users/notifications";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const NotificationItem = ({ n }: { n: NotificationItemType }) => {
  const { t } = useTranslation();
  const isOvertaken = n.type === "overtaken";
  const isFollowApproved = n.type === "followApproved";
  const diff = (n.rivalScore || 0) - (n.myScore || 0);

  return (
    <Link href={`/users/${n.senderId}`} className="block">
      <div
        className={cn(
          "flex items-center gap-3 p-3 transition-colors border-b border-bpim-border",
          "hover:bg-bpim-overlay/50 last:border-b-0",
        )}
      >
        <Avatar className="h-9 w-9 border border-bpim-border">
          <AvatarImage src={n.senderImage ?? ""} alt={n.senderName} />
          <AvatarFallback>{n.senderName.slice(0, 2)}</AvatarFallback>
        </Avatar>

        <Stack gap="micro" grow minWidth="0">
          <Text variant="caption">{dayjs(n.timestamp).fromNow()}</Text>

          <Text as="div" variant="body" leading="snug">
            <Text variant="inherit" weight="bold" color="text">
              {n.senderName}
            </Text>
            {isOvertaken ? (
              <>
                {t("notifications.overtaken.pre")}
                <Text variant="inherit" weight="bold" color="primary">
                  {n.songTitle}[
                  {(n.songDifficulty || "").charAt(0).toUpperCase()}]
                </Text>
                {t("notifications.overtaken.post")}
                <Inline
                  textSize="xs"
                  foreground="primary-soft"
                  gap="md"
                  align="center"
                  marginTop="xs"
                >
                  <span>
                    {t("notifications.myScore")}
                    {n.myScore || 0}
                  </span>
                  <span>
                    {t("notifications.rivalScore")}
                    {n.rivalScore || 0}
                  </span>
                  <Badge
                    variant="destructive"
                    className="h-4 px-1.5 text-[10px] font-bold"
                  >
                    -{diff}
                  </Badge>
                </Inline>
              </>
            ) : isFollowApproved ? (
              t("notifications.followApproved.msg")
            ) : (
              t("notifications.follow.msg")
            )}
          </Text>
        </Stack>
      </div>
    </Link>
  );
};

export default NotificationItem;
