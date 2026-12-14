import type { ReactNode } from "react";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { ScanSearch as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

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
        <PageHeading
          icon={PageHeadingIcon}
          title={title}
          description={description}
        />
        <PageContainer>{children}</PageContainer>
      </DashboardLayout>
    );
  }

  return (
    <UserProfileLayout userId={userId} currentTab="tendency">
      <ProfileMeta title={title} noIndex />
      <Stack asChild gap="xl">
        <section className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-4 md:p-6">
          <Text as="h1" variant="strong">
            {title}
          </Text>
          {children}
        </section>
      </Stack>
    </UserProfileLayout>
  );
}

export default TendencyShell;
