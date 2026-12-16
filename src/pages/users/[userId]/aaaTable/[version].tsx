import { useRouter } from "next/router";
import { useUser } from "@/contexts/users/UserContext";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import UserProfileLayout from "@/components/partials/common/Profile/Layout/layout";
import AAATableContent from "@/components/partials/common/Metrics/AAATable";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import ProfileMeta from "@/components/partials/common/Profile/Meta";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useIsOwnProfile } from "@/hooks/users/useIsOwnProfile";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

export default function UserAAATablePage() {
  const router = useRouter();
  const { isLoading: isUserLoading } = useUser();
  const { t } = useTranslation();

  const { userId, version } = router.query;
  const uid = (userId as string) || "";
  const v = (version as string) || latestVersion;

  const isOwnedByFbId = useIsOwnProfile(userId);

  if (!router.isReady || isUserLoading) return null;

  if (isOwnedByFbId) {
    return (
      <DashboardLayout>
        <Meta title={t("page.aaaTable.title")} noIndex />
        <AAATableContent userId={uid} defaultVersion={v} />
      </DashboardLayout>
    );
  }

  return (
    <UserProfileLayout userId={uid} currentTab="aaaTable">
      <ProfileMeta title={t("page.aaaTable.title")} />
      <Flex direction="col" gap={4}>
        <Box
          rounded="2xl"
          transition="all"
          border
          borderColor="bpim-border"
          bg="bpim-bg/40"
          pad={{ base: "lg", md: "xl" }}
          shadow="xl"
          backdropBlur="md"
        >
          <AAATableContent userId={uid} defaultVersion={v} isSelf={false} />
        </Box>
      </Flex>
    </UserProfileLayout>
  );
}
