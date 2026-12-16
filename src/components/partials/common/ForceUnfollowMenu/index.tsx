"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MoreVertical, UserX } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { useUser } from "@/contexts/users/UserContext";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { useForceUnfollow } from "@/hooks/users/useForceUnfollow";
import { useTranslation } from "@/hooks/common/useTranslation";
import { UserRelationship } from "@/types/users/profile";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";

/**
 * 「強制フォロー解除」の三点メニュー。相手が自分をフォローしている場合のみ表示する（解除対象の follows が無ければ出さない）。
 * 公開設定は問わず、任意のフォロワーを外せるようにする。
 */
const ForceUnfollowMenu = ({
  userId,
  relationship,
  onSuccess,
}: {
  userId: string;
  relationship: UserRelationship;
  /** 強制フォロー解除が成功した後に呼ばれる（閲覧中プロフィールの再取得等に使う） */
  onSuccess?: () => void;
}) => {
  const { t } = useTranslation();
  const { user } = useUser();
  const isMe = useIsOwnProfile(userId);
  const { forceUnfollow, isUpdating } = useForceUnfollow(userId);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  if (isMe || !user || !relationship.isFollowedBy) {
    return null;
  }

  const handleConfirm = async () => {
    try {
      await forceUnfollow();
    } catch {
      toast.error(t("follow.forceUnfollow.failed"));
      return;
    }
    setIsConfirmOpen(false);
    onSuccess?.();
  };

  return (
    <>
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Box asChild h={8} w={8} shrink={0}>
            <Button
              shape="pill"
              variant="outline"
              size="icon"
              aria-label={t("common.moreActions")}
            >
              <Box as={MoreVertical} h={4} w={4} />
            </Button>
          </Box>
        </PopoverTrigger>
        <Box
          asChild
          w="auto"
          borderColor="bpim-border"
          bg="bpim-surface-2"
          pad="xs"
        >
          <PopoverContent align="end">
            <Surface
              display="flex"
              variant="ghost"
              padding="sm"
              interactive
              as="button"
              w="full"
              align="center"
              gap={2}
              textAlign="left"
              textStyle="lead"
              tone="danger"
              onClick={() => {
                setIsPopoverOpen(false);
                setIsConfirmOpen(true);
              }}
            >
              <Box as={UserX} h={4} w={4} />
              {t("follow.forceUnfollow.action")}
            </Surface>
          </PopoverContent>
        </Box>
      </Popover>

      <ActionConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirm}
        isLoading={isUpdating}
        title={t("follow.forceUnfollow.dialogTitle")}
        description={t(
          user.isPublic
            ? "follow.forceUnfollow.dialogDescPublic"
            : "follow.forceUnfollow.dialogDescPrivate",
        )}
        confirmLabel={t("follow.forceUnfollow.action")}
        isDestructive
      />
    </>
  );
};

export default ForceUnfollowMenu;
