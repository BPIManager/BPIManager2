"use client";

import { useState } from "react";
import dayjs from "@/lib/dayjs";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { PendingFollowRequest } from "@/hooks/users/useFollowRequests";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
    <Surface
      display="flex"
      variant="divided"
      padding="md"
      align="center"
      gap={3}
    >
      <Box asChild h={9} w={9}>
        <Avatar frame="bordered">
          <AvatarImage
            src={request.requesterImage ?? ""}
            alt={request.requesterName}
          />
          <AvatarFallback>{request.requesterName.slice(0, 2)}</AvatarFallback>
        </Avatar>
      </Box>

      <Flex minW={0} flex={1} direction="col" gap={1}>
        <Text textStyle="caption" tone="muted">
          {dayjs(request.createdAt).fromNow()}
        </Text>
        <Box textStyle="lead" tone="default">
          <Text textStyle="strong" tone="default">
            {request.requesterName}
          </Text>
          {request.kind === "legacy"
            ? t("notifications.requests.legacyMsg")
            : t("notifications.requests.msg")}
          {request.kind === "legacy" && " "}
          {request.kind === "legacy" && (
            <Box asChild h={4} padX="sm" textStyle="label">
              <Badge variant="secondary">
                {t("notifications.requests.legacyBadge")}
              </Badge>
            </Box>
          )}
        </Box>
        <Flex gap={2}>
          <Box asChild h={7} textStyle="body">
            <Button
              size="sm"
              disabled={isUpdating}
              onClick={() => handle(onApprove)}
            >
              {t("notifications.requests.approve")}
            </Button>
          </Box>
          <Box asChild h={7} textStyle="body">
            <Button
              size="sm"
              variant="outline"
              disabled={isUpdating}
              onClick={() => handle(onReject)}
            >
              {t("notifications.requests.reject")}
            </Button>
          </Box>
        </Flex>
      </Flex>
    </Surface>
  );
};

export default NotificationRequestItem;
