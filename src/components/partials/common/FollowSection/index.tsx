"use client";

import { useState } from "react";
import { Check, Plus, Settings2 } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useUser } from "@/contexts/users/UserContext";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import { cn } from "@/lib/utils";
import { UserRelationship } from "@/types/users/profile";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const FollowSection = ({
  relationship,
  onToggle,
  isUpdating,
  userId,
  className,
  onModal,
}: {
  relationship: UserRelationship;
  onToggle?: () => void;
  isUpdating?: boolean;
  userId: string;
  className?: string;
  onModal?: boolean;
}) => {
  const { fbUser } = useUser();
  const { t } = useTranslation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isLoggedIn = !!fbUser?.uid;
  const isMe = useIsOwnProfile(userId);

  if (isMe) {
    return (
      <>
        <Button
          onClick={() => setIsSettingsOpen(true)}
          variant="outline"
          className={cn("", className)}
          fullWidth={true}
          textWeight={"bold"}
          height={"9"}
        >
          <Settings2 className="mr-2 h-4 w-4" />
          {t("common.edit")}
        </Button>
        <AccountSettings
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
      </>
    );
  }

  const renderButtonContent = () => (
    <>
      {isUpdating ? (
        <LoadingSpinner size="sm" className="mr-2" />
      ) : relationship.isFollowing ? (
        <Check className="mr-2 h-4 w-4" />
      ) : (
        <Plus className="mr-2 h-4 w-4" />
      )}
      {relationship.isFollowing
        ? t("followSection.following")
        : t("followSection.follow")}
    </>
  );

  return (
    <Stack gap="md" align="center" fullWidth>
      {isLoggedIn ? (
        <Button
          variant={relationship.isFollowing ? "success" : "primary"}
          size="lg"
          onClick={onToggle}
          disabled={isUpdating}
          className={cn("", className)}
          fullWidth={true}
          textWeight={"bold"}
          transition={"all"}
        >
          {renderButtonContent()}
        </Button>
      ) : (
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="primary"
              size="lg"
              className={cn("", className)}
              fullWidth={true}
              textWeight={"bold"}
            >
              {renderButtonContent()}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md border-none bg-transparent p-0 shadow-none outline-none">
            <LoginRequiredCard isModal />
          </DialogContent>
        </Dialog>
      )}

      {!onModal && (
        <Inline height="5" gap="none" align="stretch" justify="center">
          {relationship.isMutual ? (
            <Badge
              variant="secondary"
              className="bg-bpim-primary/10 text-bpim-primary border-bpim-border px-2 py-0 text-[10px]"
            >
              {t("followSection.mutual")}
            </Badge>
          ) : relationship.isFollowedBy ? (
            <Badge
              variant="secondary"
              className="bg-bpim-primary/10 text-bpim-primary border-bpim-border px-2 py-0 text-[10px]"
            >
              {t("followSection.followedBy")}
            </Badge>
          ) : null}
        </Inline>
      )}
    </Stack>
  );
};

export default FollowSection;
