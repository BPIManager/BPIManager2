import { ExternalLink } from "lucide-react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import RadarSectionChart from "@/components/ui/complex/chart/bpi-radar";
import type { Props } from "./types";
import { Inline, Grid } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

/** 新方式BPIの理論的な説明（Notion）。 */
const THEORY_URL =
  "https://app.notion.com/p/BPI-3d69989ca87a8187b66dd2345c04f1cb";
/** 新方式BPIの設計判断・経緯を追跡している GitHub issue。 */
const DESIGN_ISSUE_URL = "https://github.com/BPIManager/BPIManager2/issues/309";

export const NoticeCard = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard className="border-amber-500/40 bg-amber-500/5 text-sm text-muted-foreground">
      <p>{t("newBpi.notice")}</p>
      <Inline gapX="xl" gapY="xs" wrap align="stretch" marginTop="md">
        <Inline asChild inline align="center" gap="xs">
          <Text
            href={THEORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            hoverUnderline
            variant="inherit"
            as="a"
            weight="medium"
            color="primary"
          >
            {t("newBpi.notice.theoryLink")}
            <ExternalLink className="h-3 w-3" />
          </Text>
        </Inline>
        <Inline asChild inline align="center" gap="xs">
          <Text
            href={DESIGN_ISSUE_URL}
            target="_blank"
            rel="noopener noreferrer"
            hoverUnderline
            variant="inherit"
            as="a"
            weight="medium"
            color="primary"
          >
            {t("newBpi.notice.issueLink")}
            <ExternalLink className="h-3 w-3" />
          </Text>
        </Inline>
      </Inline>
    </DashboardCard>
  );
};

export const SummaryCards = ({
  currentTotalBpi,
  newTotalBpi,
  comparableCount,
}: Pick<Props, "currentTotalBpi" | "newTotalBpi" | "comparableCount">) => {
  const { t } = useTranslation();
  return (
    <Grid gap="xl" columns={1} smColumns={3}>
      <DashboardCard>
        <Text as="div" variant="inherit" size="xs" color="muted-foreground">
          {t("newBpi.summary.currentTotal")}
        </Text>
        <Text
          as="div"
          variant="inherit"
          marginTop="xs"
          size="2xl"
          weight="bold"
        >
          {currentTotalBpi !== null ? currentTotalBpi.toFixed(2) : "—"}
        </Text>
      </DashboardCard>
      <DashboardCard>
        <Text as="div" variant="inherit" size="xs" color="muted-foreground">
          {t("newBpi.summary.newTotal")}
        </Text>
        <Text
          as="div"
          variant="inherit"
          marginTop="xs"
          size="2xl"
          weight="bold"
        >
          {newTotalBpi !== null ? newTotalBpi.toFixed(2) : "—"}
        </Text>
      </DashboardCard>
      <DashboardCard>
        <Text as="div" variant="inherit" size="xs" color="muted-foreground">
          {t("newBpi.summary.songCount")}
        </Text>
        <Text
          as="div"
          variant="inherit"
          marginTop="xs"
          size="2xl"
          weight="bold"
        >
          {comparableCount}
        </Text>
      </DashboardCard>
    </Grid>
  );
};

export const RadarComparisonCard = ({
  radarCurrent,
  radarNew,
}: Pick<Props, "radarCurrent" | "radarNew">) => {
  const { t } = useTranslation();
  if (!radarCurrent || !radarNew) return null;
  return (
    <DashboardCard>
      <Text
        as="p"
        variant="inherit"
        marginBottom="md"
        size="xs"
        color="muted-foreground"
      >
        {t("newBpi.radar.desc")}
      </Text>
      <RadarSectionChart data={radarCurrent} rivalData={radarNew} />
    </DashboardCard>
  );
};
