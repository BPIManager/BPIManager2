import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { Ticket as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import RequireAuth from "@/components/partials/shell/RequireAuth";
import { useUser } from "@/contexts/users/UserContext";
import TicketsSection from "@/components/partials/features/Tickets";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function TicketsPage() {
  const { isLoading: isUserLoading, fbUser } = useUser();
  const { t } = useTranslation();

  return (
    <RequireAuth isLoading={isUserLoading} isAuthenticated={!!fbUser}>
      <DashboardLayout>
        <Meta title={t("page.tickets.title")} noIndex />
        <PageHeading icon={PageHeadingIcon}
          title={t("page.tickets.title")}
          description={t("page.tickets.desc")}
        />
        <PageContainer>
          <TicketsSection />
        </PageContainer>
      </DashboardLayout>
    </RequireAuth>
  );
}
