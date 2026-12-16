"use client";

import { useRouter } from "next/router";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import { useFollowList } from "@/hooks/users/useFollowList";
import UserFollowCard from "./ui";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, UserCheck, Users } from "lucide-react";
import { LoadingSpinner, SectionLoader } from "@/components/ui/loading-spinner";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import ViewPermissionsModal from "@/components/partials/modal/ViewPermissions";
import { useUser } from "@/contexts/users/UserContext";
import { useFollowRequests } from "@/hooks/users/useFollowRequests";
import { useViewPermissions } from "@/hooks/users/useViewPermissions";
import { useState } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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

  const handleTabChange = (value: string) => {
    router.push(`/users/${userId}/${value}`, undefined, {
      shallow: true,
    });
  };

  return (
    <UserProfileLayout userId={userId} currentTab="">
      <Box asChild p={{ base: 4, md: 6 }}>
        <DashCard>
          <Box asChild w="full">
            <Tabs value={type} onValueChange={handleTabChange}>
              <AppTabsGroup
                visual="pill"
                iconOnly
                listClassName="mb-6"
                tabs={[
                  {
                    value: "following",
                    label: t("profile.follow.following"),
                    icon: UserCheck,
                  },
                  {
                    value: "followers",
                    label: t("profile.follow.followers"),
                    icon: Users,
                  },
                ]}
              />

              <Flex asChild mt={0} direction="col" gap={4} outline="none">
                <TabsContent value={type}>
                  {isOwnPrivateFollowers && (
                    // 閲覧権限の状況（承認済み/承認待ちの件数）と管理への入口。フォロワー一覧が空でも出す
                    <Flex
                      wrap="wrap"
                      align="center"
                      justify="between"
                      gap={3}
                      rounded="xl"
                      border
                      borderColor="bpim-border"
                      bg="bpim-surface-2/60"
                      p={3}
                    >
                      <Flex wrap="wrap" align="center" gap={2}>
                        <Box
                          as={ShieldCheck}
                          h={4}
                          w={4}
                          color="bpim-primary"
                        />
                        <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                          {t("viewPermissions.title")}
                        </Text>
                        <Box asChild px={1.5} fontSize="2xs" fontWeight="bold">
                          <Badge variant="secondary">
                            {t("viewPermissions.badge.approved")}{" "}
                            {approved.length}
                          </Badge>
                        </Box>
                        <Box asChild px={1.5} fontSize="2xs" fontWeight="bold">
                          <Badge variant="outline">
                            {t("viewPermissions.badge.pending")}{" "}
                            {requests.length}
                          </Badge>
                        </Box>
                      </Flex>
                      <Box
                        asChild
                        h={8}
                        shrink={0}
                        px={4}
                        fontSize="xs"
                        fontWeight="bold"
                      >
                        <Button
                          size="sm"
                          onClick={() => setIsPermissionsOpen(true)}
                        >
                          {t("common.manage")}
                        </Button>
                      </Box>
                    </Flex>
                  )}
                  {isError ? (
                    <FetchErrorState error={isError} />
                  ) : users.length === 0 && !isLoading ? (
                    <Flex
                      direction="col"
                      align="center"
                      justify="center"
                      py={16}
                      gap={2}
                    >
                      <Text
                        as="p"
                        fontSize="sm"
                        fontWeight="bold"
                        color="bpim-muted"
                      >
                        {t("profile.follow.noUsers")}
                      </Text>
                    </Flex>
                  ) : (
                    <Flex direction="col" gap={6}>
                      <Grid cols={{ base: 1, md: 2 }} gap={4}>
                        {users.map((followUser) => (
                          <UserFollowCard
                            key={followUser.userId}
                            user={followUser}
                            permission={permissionOf(followUser.userId)}
                          />
                        ))}
                      </Grid>

                      {!isReachingEnd && (
                        <Flex justify="center" pt={4}>
                          <Box
                            asChild
                            color="bpim-muted"
                            _hover={{
                              bg: "bpim-overlay/50",
                              color: "bpim-text",
                            }}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={loadMore}
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Box asChild mr={2}>
                                  <LoadingSpinner size="sm" />
                                </Box>
                              ) : null}
                              {t("profile.follow.loadMore")}
                            </Button>
                          </Box>
                        </Flex>
                      )}

                      {isLoading && users.length === 0 && (
                        <Box asChild py={10}>
                          <SectionLoader />
                        </Box>
                      )}
                    </Flex>
                  )}
                </TabsContent>
              </Flex>
            </Tabs>
          </Box>
        </DashCard>
      </Box>
      <ViewPermissionsModal
        isOpen={isPermissionsOpen}
        onClose={() => setIsPermissionsOpen(false)}
      />
    </UserProfileLayout>
  );
}
