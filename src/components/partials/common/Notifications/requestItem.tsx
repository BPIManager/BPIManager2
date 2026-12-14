"use client";

import { useState } from "react";
import dayjs from "@/lib/dayjs";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { PendingFollowRequest } from "@/hooks/users/useFollowRequests";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const NotificationRequestItem = ({
  request,
  onApprove,
  onReject,
}: {
  request: PendingFollowRequest;
  onApprove: (request: PendingFollowRequest) => Promise<void>;
  onReject: (request: PendingFollowRequest) => Promise<void>;
}) => {
  const { t } = useTranslation();
  const [isUpdating, setIsUpdating] = useState(false);

  const handle = async (
    action: (request: PendingFollowRequest) => Promise<void>,
  ) => {
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      await action(request);
    } catch {
      toast.error(t("notifications.requests.actionFailed"));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Inline
      borderSide="bottom"
      lastChildBorderBottom="none"
      gap="lg"
      align="center"
      border="default"
      padding="lg"
    >
      <Avatar className="h-9 w-9 border border-bpim-border">
        <AvatarImage
          src={request.requesterImage ?? ""}
          alt={request.requesterName}
        />
        <AvatarFallback>{request.requesterName.slice(0, 2)}</AvatarFallback>
      </Avatar>

      <Stack gap="xs" minWidth="0" grow>
        <Text variant="caption">{dayjs(request.createdAt).fromNow()}</Text>
        <Text as="div" variant="body" leading="snug">
          <Text variant="inherit" weight="bold" color="text">
            {request.requesterName}
          </Text>
          {request.kind === "legacy"
            ? t("notifications.requests.legacyMsg")
            : t("notifications.requests.msg")}
          {request.kind === "legacy" && (
            <Badge
              variant="secondary"
              className="ml-2 h-4 px-1.5 text-[10px] font-bold"
            >
              {t("notifications.requests.legacyBadge")}
            </Badge>
          )}
        </Text>
        <Inline gap="md" align="stretch" marginTop="xs">
          <Button
            size="sm"
            paddingX="lg"
            disabled={isUpdating}
            onClick={() => handle(onApprove)}
          >
            {t("notifications.requests.approve")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            paddingX="lg"
            disabled={isUpdating}
            onClick={() => handle(onReject)}
          >
            {t("notifications.requests.reject")}
          </Button>
        </Inline>
      </Stack>
    </Inline>
  );
};

export default NotificationRequestItem;
