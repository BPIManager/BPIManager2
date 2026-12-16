"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import PrivateAccountBadge from "@/components/ui/complex/user/private-account-badge/private-account-badge";
import ProfileHeader from "@/components/ui/complex/user/profile-header/profile-header";
import FollowSection from "@/components/partials/common/FollowSection";
import ForceUnfollowMenu from "@/components/partials/common/ForceUnfollowMenu";
import FollowStats from "./followCount";
import FollowListSheet, {
  type FollowListType,
} from "@/components/partials/modal/FollowList";
import { useRouter } from "next/router";
import { useState } from "react";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import { XIcon } from "@/components/partials/common/Auth/Buttons";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import { useStaticProfile } from "@/contexts/profile/ProfileContext";
import { ExternalLink } from "lucide-react";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import Box from "@/components/ui/complex/layout/box/box";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const ProfileHeaderSection = ({
  onFollowToggle,
  isUpdating = false,
  onRelationshipChange,
}: {
  onFollowToggle?: () => void;
  isUpdating?: boolean;
  onRelationshipChange?: () => void;
}) => {
  const { profile } = useStaticProfile();
  const router = useRouter();
  // 開閉は ?follows= に持たせ、戻る操作で閉じられるようにする
  const queried = router.query.follows;
  const isOpen = queried === "following" || queried === "followers";
  // 閉じる途中は query が消えるので、最後に開いていた一覧を残して切り替わりを防ぐ
  const [lastType, setLastType] = useState<FollowListType>("following");
  const listType: FollowListType = isOpen ? queried : lastType;

  const withFollows = (follows?: FollowListType) => {
    const { follows: _omit, ...rest } = router.query;
    return {
      pathname: router.pathname,
      query: follows ? { ...rest, follows } : rest,
    };
  };
  const openList = (type: FollowListType) => {
    setLastType(type);
    router.push(withFollows(type), undefined, { shallow: true });
  };
  const changeType = (type: FollowListType) => {
    setLastType(type);
    router.replace(withFollows(type), undefined, { shallow: true });
  };
  const closeList = () => {
    setLastType(listType);
    router.replace(withFollows(), undefined, { shallow: true });
  };

  return (
    <>
      <ProfileHeader
        avatar={
          <Box asChild h="full" w="full">
            <Avatar frame="raised">
              <AvatarImage src={profile.profileImage ?? undefined} />
              <Box asChild textStyle="display">
                <AvatarFallback>{profile.userName?.slice(0, 2)}</AvatarFallback>
              </Box>
            </Avatar>
          </Box>
        }
        name={profile.userName}
        background={profile.headerBackground}
        badges={
          <>
            {!profile.isPublic && <PrivateAccountBadge />}
            {profile.role && (
              <RoleBadge {...profile.role} variant="full" size="small" />
            )}
          </>
        }
        links={
          (profile.iidxId || profile.xId) && (
            <>
              {profile.iidxId && (
                <Box
                  as="form"
                  method="post"
                  action={`https://p.eagate.573.jp/game/2dx/${latestVersion}/rival/rival_search.html#rivalsearch`}
                  target="_blank"
                  rel="noopener noreferrer"
                  display="contents"
                >
                  <input
                    type="hidden"
                    name="iidxid"
                    value={profile.iidxId.replace(/\D/g, "")}
                  />
                  <input type="hidden" name="mode" value="1" />
                  <TextLink
                    as="button"
                    type="submit"
                    align="center"
                    gap={1}
                    cursor="pointer"
                    tone="primary"
                  >
                    IIDX: {formatIIDXId(profile.iidxId)}
                    <Box as={ExternalLink} h={3} w={3} />
                  </TextLink>
                </Box>
              )}
              {profile.xId && (
                <TextLink
                  href={`https://x.com/${profile.xId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  align="center"
                  gap={1}
                  tone="primary"
                >
                  <Box asChild h={3} w={3} fill="current">
                    <XIcon />
                  </Box>
                  <span>@{profile.xId}</span>
                  <Box as={ExternalLink} h={3} w={3} />
                </TextLink>
              )}
            </>
          )
        }
        bio={profile.profileText}
        follows={<FollowStats follows={profile.follows} onOpen={openList} />}
        actions={
          <>
            <Box asChild h={8} w="auto" minW={25} padX="lg" textStyle="heading">
              <FollowSection
                userId={profile.userId}
                isUpdating={isUpdating}
                relationship={profile.relationship}
                onToggle={onFollowToggle}
              />
            </Box>
            <ForceUnfollowMenu
              userId={profile.userId}
              relationship={profile.relationship}
              onSuccess={onRelationshipChange}
            />
          </>
        }
      />
      <FollowListSheet
        userId={profile.userId}
        open={isOpen}
        type={listType}
        onTypeChange={changeType}
        onClose={closeList}
      />
    </>
  );
};

export default ProfileHeaderSection;
