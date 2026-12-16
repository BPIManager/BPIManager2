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
        <Box asChild w="full" rounded="full" fontWeight="bold" h={9}>
          <Button
            onClick={() => setIsSettingsOpen(true)}
            variant="outline"
            className={className}
          >
            <Box as={Settings2} mr={2} h={4} w={4} />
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
        <Box asChild mr={2}>
          <LoadingSpinner size="sm" />
        </Box>
      ) : relationship.isFollowing ? (
        <Box as={Check} mr={2} h={4} w={4} />
      ) : (
        <Box as={Plus} mr={2} h={4} w={4} />
      )}
      {relationship.isFollowing
        ? t("followSection.following")
        : t("followSection.follow")}
    </>
  );

  return (
    <Flex direction="col" align="center" gap={2} w="full">
      {isLoggedIn ? (
        <Box
          asChild
          w="full"
          rounded="full"
          fontWeight="bold"
          h={9}
          transition="all"
          bg={relationship.isFollowing ? "bpim-success" : "bpim-primary"}
          color="bpim-bg"
          _hover={{
            bg: relationship.isFollowing
              ? "bpim-success/80"
              : "bpim-primary/80",
          }}
        >
          <Button
            onClick={onToggle}
            disabled={isUpdating}
            className={className}
          >
            {renderButtonContent()}
          </Button>
        </Box>
      ) : (
        <>
          <Box
            asChild
            w="full"
            rounded="full"
            fontWeight="bold"
            h={9}
            bg="bpim-primary"
            color="bpim-bg"
            _hover={{ bg: "bpim-primary/80" }}
          >
            <Button onClick={() => setIsLoginOpen(true)} className={className}>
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
            <Box
              asChild
              bg="bpim-primary/10"
              color="bpim-primary"
              borderColor="bpim-border"
              px={2}
              py={0}
              fontSize="2xs"
            >
              <Badge variant="secondary">{t("followSection.mutual")}</Badge>
            </Box>
          ) : relationship.isFollowedBy ? (
            <Box
              asChild
              bg="bpim-primary/10"
              color="bpim-primary"
              borderColor="bpim-border"
              px={2}
              py={0}
              fontSize="2xs"
            >
              <Badge variant="secondary">{t("followSection.followedBy")}</Badge>
            </Box>
          ) : null}
        </Flex>
      )}
    </Flex>
  );
};

export default FollowSection;
