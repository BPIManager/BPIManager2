import { TrendingUp } from "lucide-react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

export const MockCurrentBpiCard = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard>
      <Text variant="eyebrow">{t("login.showcase.growth.cardTitle")}</Text>
      <Inline gap="3xl" align="end" marginTop="xl">
        <Text
          variant="inherit"
          size="4xl"
          weight="bold"
          color="text"
          leading="none"
          tracking="tighter"
          family="mono"
          tabular
        >
          47.83
        </Text>
        <Stack gap="xs">
          <Text variant="eyebrow">{t("login.showcase.growth.rankLabel")}</Text>
          <Text variant="inherit" size="lg" weight="bold" color="text">
            ~62
            <Text
              variant="inherit"
              size="xs"
              weight="normal"
              color="muted"
              marginStart="xs"
            >
              {t("login.showcase.growth.rankUnit")}
            </Text>
          </Text>
        </Stack>
      </Inline>
      <Inline
        borderColor="primary-soft"
        background="primary-faint"
        gap="md"
        align="center"
        radius="lg"
        border="default"
        paddingX="lg"
        paddingY="md"
        marginTop="xl"
      >
        <Text variant="caption" family="mono">
          2025-04-01
        </Text>
        <Text variant="muted" family="mono">
          38.21
        </Text>
        <Inline asChild align="center" gap="xs">
          <Text
            variant="inherit"
            size="sm"
            weight="bold"
            color="success"
            family="mono"
            marginStart="auto"
          >
            <TrendingUp className="h-3 w-3" />
            +9.62
          </Text>
        </Inline>
      </Inline>
    </DashboardCard>
  );
};
