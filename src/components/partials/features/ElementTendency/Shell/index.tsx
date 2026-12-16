import type { ReactNode } from "react";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { PageContainer, PageHeader } from "@/components/ui/complex/page-header";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import DashCard from "@/components/ui/complex/dash-card";

interface TendencyShellProps {
  userId: string;
  title: string;
  description?: string;
  children: ReactNode;
}

/** 譜面傾向別実力分析のページの殻。自分のページとほかのユーザーのページで外枠を変える */
function TendencyShell({ userId, title, description, children }: TendencyShellProps) {
  const isOwn = useIsOwnProfile(userId);

  if (isOwn) {
    return (
      <DashboardLayout>
        <Meta title={title} noIndex />
        <PageHeader title={title} description={description} />
        <PageContainer>{children}</PageContainer>
      </DashboardLayout>
    );
  }

  return (
    <UserProfileLayout userId={userId} currentTab="tendency">
      <ProfileMeta title={title} noIndex />
      <DashCard as="section" className="flex flex-col gap-4 p-4 md:p-6">
        <h1 className="text-sm font-bold text-bpim-text">{title}</h1>
        {children}
      </DashCard>
    </UserProfileLayout>
  );
}

export default TendencyShell;
