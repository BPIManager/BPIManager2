import { useRouter } from "next/router";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import RequireAuth from "@/components/partials/shell/RequireAuth";
import GoalDetail from "@/components/partials/features/Analytics/GoalDetail";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function GoalDetailPage() {
  const { isLoading: isUserLoading, fbUser } = useUser();
  const { t } = useTranslation();
  const { query, isReady } = useRouter();

  return (
    <RequireAuth
      isLoading={!isReady || isUserLoading}
      isAuthenticated={!!fbUser}
    >
      <DashboardLayout>
        <Meta title={t("page.optimizer.title")} noIndex />
        <GoalDetail reportId={String(query.reportId)} />
      </DashboardLayout>
    </RequireAuth>
  );
}
