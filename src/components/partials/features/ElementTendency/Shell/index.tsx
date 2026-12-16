import type { ReactNode } from "react";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface TendencyShellProps {
  userId: string;
  title: string;
  description?: string;
  children: ReactNode;
}

/** 譜面傾向別実力分析のページの殻。自分のページとほかのユーザーのページで外枠を変える */
function TendencyShell({
  userId,
  title,
  description,
  children,
}: TendencyShellProps) {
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
      <Flex asChild direction="col" gap={4} p={{ base: 4, md: 6 }}>
        <DashCard as="section">
          <Text as="h1" fontSize="sm" fontWeight="bold" color="bpim-text">
            {title}
          </Text>
          {children}
        </DashCard>
      </Flex>
    </UserProfileLayout>
  );
}

export default TendencyShell;
