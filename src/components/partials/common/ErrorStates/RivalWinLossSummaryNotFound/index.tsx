import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { UserPlus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

const RivalWinLossSummaryNotFound = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard className="flex flex-col items-center justify-center gap-4 p-8">
      <UserPlus className="h-10 w-10 text-bpim-muted" />
      <Stack gap="xs" align="center" textAlign="center">
        <Text variant="inherit" as="p" weight="bold" color="text">
          {t("dashboard.rivals.noRivals")}
        </Text>
        <Text as="p" variant="supporting">
          {t("dashboard.rivals.noRivalsDesc")}
        </Text>
      </Stack>
      <Button
        asChild
        variant="outline"
        size="sm"
        borderColor="yellow-strong"
        background="yellow-alert-soft"
        foreground="yellow-500"
        transition="colors"
        hoverBackground="yellow-muted"
        hoverForeground="yellow-400"
        marginTop="md"
        paddingX="xl"
      >
        <Link href="/rivals/search">{t("dashboard.rivals.findSimilar")}</Link>
      </Button>
    </DashboardCard>
  );
};

export default RivalWinLossSummaryNotFound;
