"use client";

import { useRouter } from "next/router";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import { useFollowList } from "@/hooks/users/useFollowList";
import UserFollowCard from "./ui";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, UserCheck, Users } from "lucide-react";
import { LoadingSpinner, SectionLoader } from "@/components/ui/loading-spinner";
import LinkTabs from "@/components/ui/complex/navigation/link-tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import ViewPermissionsModal from "@/components/partials/modal/ViewPermissions";
import { useUser } from "@/contexts/users/UserContext";
import { useFollowRequests } from "@/hooks/users/useFollowRequests";
import { useViewPermissions } from "@/hooks/users/useViewPermissions";
import { useState } from "react";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

export default function FollowPage({
  type,
}: {
  type: "following" | "followers";
}) {
  const router = useRouter();
  const userId = router.query.userId as string;

  const { users, isLoading, isReachingEnd, isError, loadMore } = useFollowList(
    userId,
    type,
  );
  const { t } = useTranslation();
  const { user } = useUser();
  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false);

  // 自分の非公開アカウントのフォロワー一覧でのみ、閲覧権限の状態と管理への入口を出す
  const isOwnPrivateFollowers =
    type === "followers" && user?.userId === userId && user?.isPublic === 0;
  const { requests } = useFollowRequests();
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

  if (!userId) return null;

  return (
    <UserProfileLayout userId={userId} currentTab="">
      <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-4 md:p-6 shadow-xl backdrop-blur-md">
        <div className="w-full">
          <Text as="div" variant="inherit" marginBottom="3xl">
            <LinkTabs
              label={
                t("profile.follow.following") +
                " / " +
                t("profile.follow.followers")
              }
              currentHref={`/users/${userId}/${type}`}
              visual="pill"
              iconOnly
              shallow
              items={[
                {
                  href: `/users/${userId}/following`,
                  label: t("profile.follow.following"),
                  icon: UserCheck,
                },
                {
                  href: `/users/${userId}/followers`,
                  label: t("profile.follow.followers"),
                  icon: Users,
                },
              ]}
            />
          </Text>

          <Stack gap="xl" marginTop="none">
            {isOwnPrivateFollowers && (
              // 閲覧権限の状況（承認済み/承認待ちの件数）と管理への入口。フォロワー一覧が空でも出す
              <Inline
                gap="lg"
                wrap
                align="center"
                justify="between"
                radius="card"
                border="default"
                surface="subtle"
                padding="lg"
              >
                <Inline gap="md" wrap align="center">
                  <ShieldCheck className="h-4 w-4 text-bpim-primary" />
                  <Text variant="strong">{t("viewPermissions.title")}</Text>
                  <Badge
                    variant="secondary"
                    className="px-1.5 text-[10px] font-bold"
                  >
                    {t("viewPermissions.badge.approved")} {approved.length}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="px-1.5 text-[10px] font-bold"
                  >
                    {t("viewPermissions.badge.pending")} {requests.length}
                  </Badge>
                </Inline>
                <Button
                  size="sm"
                  height="8"
                  noShrink
                  paddingX="xl"
                  onClick={() => setIsPermissionsOpen(true)}
                  weight="bold"
                >
                  {t("common.manage")}
                </Button>
              </Inline>
            )}
            {isError ? (
              <FetchErrorState error={isError} />
            ) : users.length === 0 && !isLoading ? (
              <Stack gap="md" align="center" justify="center" paddingY="8xl">
                <Text
                  variant="inherit"
                  as="p"
                  size="sm"
                  weight="bold"
                  color="muted"
                >
                  {t("profile.follow.noUsers")}
                </Text>
              </Stack>
            ) : (
              <Stack gap="3xl">
                <Grid gap="xl" columns={1} mdColumns={2}>
                  {users.map((followUser) => (
                    <UserFollowCard
                      key={followUser.userId}
                      user={followUser}
                      permission={permissionOf(followUser.userId)}
                    />
                  ))}
                </Grid>

                {!isReachingEnd && (
                  <Inline
                    paddingTop="xl"
                    gap="none"
                    align="stretch"
                    justify="center"
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={loadMore}
                      disabled={isLoading}
                      foreground="muted"
                      hoverBackground="overlay-muted"
                      hoverForeground="text"
                    >
                      {isLoading ? (
                        <LoadingSpinner size="sm" className="mr-2" />
                      ) : null}
                      {t("profile.follow.loadMore")}
                    </Button>
                  </Inline>
                )}

                {isLoading && users.length === 0 && (
                  <SectionLoader className="py-10" />
                )}
              </Stack>
            )}
          </Stack>
        </div>
      </div>
      <ViewPermissionsModal
        isOpen={isPermissionsOpen}
        onClose={() => setIsPermissionsOpen(false)}
      />
    </UserProfileLayout>
  );
}
