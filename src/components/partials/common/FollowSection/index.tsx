"use client";

import { useState } from "react";
import { Check, Plus, Settings2 } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useUser } from "@/contexts/users/UserContext";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import { UserRelationship } from "@/types/users/profile";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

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
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const isLoggedIn = !!fbUser?.uid;
  const isMe = useIsOwnProfile(userId);

  if (isMe) {
    return (
      <>
        <Box asChild w="full" textStyle="strong" h={9}>
          <Button
            shape="pill"
            onClick={() => setIsSettingsOpen(true)}
            variant="outline"
            className={className}
          >
            <Box as={Settings2} h={4} w={4} />
            {t("common.edit")}
          </Button>
        </Box>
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
        <LoadingSpinner size="sm" />
      ) : relationship.isFollowing ? (
        <Box as={Check} h={4} w={4} />
      ) : (
        <Box as={Plus} h={4} w={4} />
      )}
      {relationship.isFollowing
        ? t("followSection.following")
        : t("followSection.follow")}
    </>
  );

  return (
    <Flex direction="col" align="center" gap={2} w="full">
      {isLoggedIn ? (
        <Box asChild w="full" textStyle="strong" h={9}>
          <Button
            variant={relationship.isFollowing ? "success" : "default"}
            shape="pill"
            onClick={onToggle}
            disabled={isUpdating}
            className={className}
          >
            {renderButtonContent()}
          </Button>
        </Box>
      ) : (
        <>
          <Box asChild w="full" textStyle="strong" h={9}>
            <Button
              shape="pill"
              onClick={() => setIsLoginOpen(true)}
              className={className}
            >
              {renderButtonContent()}
            </Button>
          </Box>
          <LoginDialog
            isOpen={isLoginOpen}
            onClose={() => setIsLoginOpen(false)}
          />
        </>
      )}

      {!onModal && (
        <Flex justify="center" h={5}>
          {relationship.isMutual ? (
            <Badge variant="accent">{t("followSection.mutual")}</Badge>
          ) : relationship.isFollowedBy ? (
            <Badge variant="accent">{t("followSection.followedBy")}</Badge>
          ) : null}
        </Flex>
      )}
    </Flex>
  );
};

export default FollowSection;
