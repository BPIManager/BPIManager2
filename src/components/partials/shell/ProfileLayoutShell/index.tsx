import { ReactNode } from "react";
import { useProfile } from "@/hooks/users/useProfile";
import { useUser } from "@/contexts/users/UserContext";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { Lock, UserMinus } from "lucide-react";
import ModeSwitchBanner from "@/components/partials/common/Rivals/ModeSwitch/ui";
import ProfileSideBar from "@/components/partials/common/Profile/Sidebar";
import { ProfileProvider } from "@/contexts/profile/ProfileContext";
import { FilterProvider } from "@/contexts/stats/FilterContext";
import { PageLoader } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid } from "@/components/ui/complex/layout/layout";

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
            {user && (
              <ModeSwitchBanner
                type={bannerType}
                targetUserId={profile.userId}
                isMe={user.userId === profile.userId}
              />
            )}

            <Grid gap="4xl" columns={1} lgColumns={4}>
              <aside className="lg:col-span-1">
                <ProfileSideBar
                  onFollowToggle={toggleFollow}
                  isUpdating={isUpdating}
                  onRelationshipChange={() => mutate()}
                />
              </aside>

              <div className="lg:col-span-3">{children()}</div>
            </Grid>
          </PageContainer>
        </DashboardLayout>
      </ProfileProvider>
    </FilterProvider>
  );
};

export default ProfileLayoutShell;
