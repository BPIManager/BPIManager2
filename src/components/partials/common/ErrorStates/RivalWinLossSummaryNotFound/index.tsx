import { UserPlus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";

const RivalWinLossSummaryNotFound = () => {
  const { t } = useTranslation();
  return (
    <DashCard padding="none">
      <EmptyState
        icon={UserPlus}
        title={t("dashboard.rivals.noRivals")}
        description={t("dashboard.rivals.noRivalsDesc")}
        action={
          <Button asChild variant="caution" size="sm">
            <Link href="/rivals/search">
              {t("dashboard.rivals.findSimilar")}
            </Link>
          </Button>
        }
      />
    </DashCard>
  );
};

export default RivalWinLossSummaryNotFound;
