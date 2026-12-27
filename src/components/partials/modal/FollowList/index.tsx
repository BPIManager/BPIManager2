"use client";

import { useState } from "react";
import { useFollowList } from "@/hooks/users/useFollowList";
import UserFollowCard from "./ui";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck } from "lucide-react";
import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";
import { SectionLoader } from "@/components/ui/loaders";
import { useTranslation } from "@/hooks/common/useTranslation";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import ViewPermissionsModal from "@/components/partials/modal/ViewPermissions";
import { useUser } from "@/contexts/users/UserContext";
import { useFollowRequests } from "@/hooks/users/useFollowRequests";
import { useViewPermissions } from "@/hooks/users/useViewPermissions";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

export type FollowListType = "following" | "followers";

interface FollowListSheetProps {
  userId: string;
  open: boolean;
  type: FollowListType;
  onTypeChange: (type: FollowListType) => void;
  onClose: () => void;
}

const FollowListBody = ({
  userId,
  type,
  onOpenPermissions,
}: {
  userId: string;
  type: FollowListType;
  onOpenPermissions: () => void;
}) => {
  const { t } = useTranslation();
  const { user } = useUser();
  const { users, isLoading, isReachingEnd, isError, loadMore } = useFollowList(
    userId,
    type,
  );

  // 自分の非公開アカウントのフォロワー一覧でのみ、閲覧権限の状態と管理への入口を出す
  const isOwnPrivateFollowers =
    type === "followers" && user?.userId === userId && user?.isPublic === 0;
  const { requests } = useFollowRequests(isOwnPrivateFollowers);
  const { approved } = useViewPermissions(isOwnPrivateFollowers);
  const pendingIds = new Set(requests.map((r) => r.requesterId));
  const approvedIds = new Set(approved.map((f) => f.followerId));
  const permissionOf = (id: string) =>
    !isOwnPrivateFollowers
      ? undefined
      : approvedIds.has(id)
        ? ("approved" as const)
        : pendingIds.has(id)
          ? ("pending" as const)
          : undefined;

  return (
    <>
      {isOwnPrivateFollowers && (
        <Surface
          display="flex"
          padding="md"
          wrap="wrap"
          align="center"
          justify="between"
          gap={3}
        >
          <Flex wrap="wrap" align="center" gap={2}>
            <Box as={ShieldCheck} h={4} w={4} tone="primary" />
            <Text textStyle="heading" tone="default">
              {t("viewPermissions.title")}
            </Text>
            <Box asChild padX="sm" textStyle="label">
              <Badge variant="secondary">
                {t("viewPermissions.badge.approved")} {approved.length}
              </Badge>
            </Box>
            <Box asChild padX="sm" textStyle="label">
              <Badge variant="outline">
                {t("viewPermissions.badge.pending")} {requests.length}
              </Badge>
            </Box>
          </Flex>
          <Box asChild h={8} shrink={0} textStyle="bodyStrong">
            <Button size="sm" onClick={onOpenPermissions}>
              {t("common.manage")}
            </Button>
          </Box>
        </Surface>
      )}
      {isError ? (
        <FetchErrorState error={isError} />
      ) : isLoading && users.length === 0 ? (
        <Box asChild padY="2xl">
          <SectionLoader />
        </Box>
      ) : users.length === 0 ? (
        <EmptyState size="compact" title={t("profile.follow.noUsers")} />
      ) : (
        <Flex direction="col" gap={2}>
          {users.map((followUser) => (
            <UserFollowCard
              key={followUser.userId}
              user={followUser}
              permission={permissionOf(followUser.userId)}
            />
          ))}
          {!isReachingEnd && (
            <Flex justify="center" padT="sm">
              <Box asChild tone="muted">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadMore}
                  disabled={isLoading}
                >
                  {isLoading ? <TileLoader /> : null}
                  {t("profile.follow.loadMore")}
                </Button>
              </Box>
            </Flex>
          )}
        </Flex>
      )}
    </>
  );
};

/** フォロー・フォロワー一覧の面 */
export default function FollowListSheet({
  userId,
  open,
  type,
  onTypeChange,
  onClose,
}: FollowListSheetProps) {
  const { t } = useTranslation();
  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false);

  return (
    <>
      <ResponsiveSheet
        open={open}
        onOpenChange={(open) => !open && onClose()}
        title={t(
          type === "followers"
            ? "profile.follow.followers"
            : "profile.follow.following",
        )}
        hideTitle
        height="tall"
        gap={2}
        headerExtra={
          <SegmentedControl
            fullWidth
            label={t("profile.follow.following")}
            value={type}
            onChange={onTypeChange}
            options={[
              { value: "following", label: t("profile.follow.following") },
              { value: "followers", label: t("profile.follow.followers") },
            ]}
          />
        }
      >
        <FollowListBody
          userId={userId}
          type={type}
          onOpenPermissions={() => {
            onClose();
            setIsPermissionsOpen(true);
          }}
        />
      </ResponsiveSheet>
      {isPermissionsOpen && (
        <ViewPermissionsModal
          isOpen={isPermissionsOpen}
          onClose={() => setIsPermissionsOpen(false)}
        />
      )}
    </>
  );
}
