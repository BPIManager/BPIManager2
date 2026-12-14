import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { Target as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import RequireAuth from "@/components/partials/shell/RequireAuth";
import { useUser } from "@/contexts/users/UserContext";
import BpiOptimizerSection from "@/components/partials/features/Analytics/BpiOptimizer";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function BpiOptimizerPage() {
  const { isLoading: isUserLoading, fbUser } = useUser();
  const { t } = useTranslation();

  return (
    <RequireAuth isLoading={isUserLoading} isAuthenticated={!!fbUser}>
      <DashboardLayout>
        <Meta title={t("page.optimizer.title")} noIndex />

        <PageHeading icon={PageHeadingIcon}
          title={t("page.optimizer.title")}
          description={t("page.optimizer.desc")}
        />

        <PageContainer>
          <BpiOptimizerSection />
        </PageContainer>
      </DashboardLayout>
    </RequireAuth>
  );
}
