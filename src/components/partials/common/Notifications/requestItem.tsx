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
    <Flex
      align="center"
      gap={3}
      borderB
      borderColor="bpim-border"
      p={3}
      _last={{ borderB: 0 }}
    >
      <Box asChild h={9} w={9} border borderColor="bpim-border">
        <Avatar>
          <AvatarImage
            src={request.requesterImage ?? ""}
            alt={request.requesterName}
          />
          <AvatarFallback>{request.requesterName.slice(0, 2)}</AvatarFallback>
        </Avatar>
      </Box>

      <Flex minW={0} flex={1} direction="col" gap={1}>
        <Text fontSize="2xs" color="bpim-muted">
          {dayjs(request.createdAt).fromNow()}
        </Text>
        <Box fontSize="sm" leading="snug" color="bpim-text">
          <Text fontWeight="bold" color="bpim-text">
            {request.requesterName}
          </Text>
          {request.kind === "legacy"
            ? t("notifications.requests.legacyMsg")
            : t("notifications.requests.msg")}
          {request.kind === "legacy" && (
            <Box asChild ml={2} h={4} px={1.5} fontSize="2xs" fontWeight="bold">
              <Badge variant="secondary">
                {t("notifications.requests.legacyBadge")}
              </Badge>
            </Box>
          )}
        </Box>
        <Flex mt={1} gap={2}>
          <Box asChild h={7} px={3} fontSize="xs">
            <Button
              size="sm"
              disabled={isUpdating}
              onClick={() => handle(onApprove)}
            >
              {t("notifications.requests.approve")}
            </Button>
          </Box>
          <Box asChild h={7} px={3} fontSize="xs">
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
    </Flex>
  );
};

export default NotificationRequestItem;
