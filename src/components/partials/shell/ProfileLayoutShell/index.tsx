import { ReactNode } from "react";
import { useProfile } from "@/hooks/users/useProfile";
import { useUser } from "@/contexts/users/UserContext";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/ui/complex/layout/page-header/page-header";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { Lock, UserMinus } from "lucide-react";
import ModeSwitchBanner from "@/components/partials/common/Rivals/ModeSwitch/ui";
import ProfileSideBar from "@/components/partials/common/Profile/Sidebar";
import { ProfileProvider } from "@/contexts/profile/ProfileContext";
import { FilterProvider } from "@/contexts/stats/FilterContext";
import { PageLoader } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

interface ProfileLayoutShellProps {
  userId: string;
  bannerType: "user" | "rival";
  /** サイドバーの隣(lg:col-span-3)に描画するタブ本体。profileは`useStaticProfile()`で取得する */
  children: () => ReactNode;
}

/**
 * 本人・ライバルのプロフィールで共通の「ローディング → 非公開/未発見/エラー → サイドバー＋タブのグリッド」シェル。
 * サイドバー隣のタブ本体のみ children（render prop）で渡す。
 */
const ProfileLayoutShell = ({
  userId,
  bannerType,
  children,
}: ProfileLayoutShellProps) => {
  const { t } = useTranslation();
  const { user } = useUser();
  const {
    profile,
    isLoading,
    isError,
    isPrivate,
    isNotFound,
    toggleFollow,
    isUpdating,
    mutate,
  } = useProfile(userId);

  if (isLoading) {
    return (
      <DashboardLayout>
        <PageLoader />
      </DashboardLayout>
    );
  }

  if (isPrivate || isNotFound || isError || !profile) {
    return (
      <DashboardLayout>
        <PageContainer>
          <FetchErrorState
            error={isError}
            title={
              isPrivate
                ? t("profileShell.privateTitle")
                : isNotFound
                  ? t("profileShell.notFoundTitle")
                  : undefined
            }
            description={
              isPrivate
                ? t("profileShell.privateDesc")
                : isNotFound
                  ? t("profileShell.notFoundDesc")
                  : undefined
            }
            icon={
              isPrivate ? (
                <Lock size={48} />
              ) : isNotFound ? (
                <UserMinus size={48} />
              ) : undefined
            }
            homeHref="/"
          />
        </PageContainer>
      </DashboardLayout>
    );
  }

  return (
    <FilterProvider>
      <ProfileProvider profile={profile}>
        <DashboardLayout>
          <PageContainer>
            <Flex direction="col" gap={4}>
              {user && (
                <ModeSwitchBanner
                  type={bannerType}
                  targetUserId={profile.userId}
                  isMe={user.userId === profile.userId}
                />
              )}

              <Grid cols={{ base: 1, lg: 4 }} gap={8}>
                <Box as="aside" colSpan={{ lg: 1 }}>
                  <ProfileSideBar
                    onFollowToggle={toggleFollow}
                    isUpdating={isUpdating}
                    onRelationshipChange={() => mutate()}
                  />
                </Box>

                <Box colSpan={{ lg: 3 }}>{children()}</Box>
              </Grid>
            </Flex>
          </PageContainer>
        </DashboardLayout>
      </ProfileProvider>
    </FilterProvider>
  );
};

export default ProfileLayoutShell;
