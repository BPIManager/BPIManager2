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
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { useUser } from "@/contexts/users/UserContext";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { useForceUnfollow } from "@/hooks/users/useForceUnfollow";
import { useTranslation } from "@/hooks/common/useTranslation";
import { UserRelationship } from "@/types/users/profile";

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
          <Button
            variant="outline"
            size="icon"
            height="8"
            width="8"
            noShrink
            aria-label={t("common.moreActions")}
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-auto border-bpim-border bg-bpim-surface-2 p-1"
        >
          <Button
            variant="unstyled"
            textSize="sm"
            foreground="danger"
            hoverBackground="overlay-base"
            display="flex"
            align="center"
            gap="md"
            paddingX="lg"
            paddingY="md"
            textAlign="left"
            onClick={() => {
              setIsPopoverOpen(false);
              setIsConfirmOpen(true);
            }}
            fullWidth
          >
            <UserX className="h-4 w-4" />
            {t("follow.forceUnfollow.action")}
          </Button>
        </PopoverContent>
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
