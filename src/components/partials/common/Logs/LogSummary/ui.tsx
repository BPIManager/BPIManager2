import { ReactNode } from "react";
import { PlusCircle, MusicIcon, ExternalLink } from "lucide-react";
import HelpTooltip from "@/components/ui/help-tooltip";
import { cn } from "@/lib/utils";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Button } from "@/components/ui/button";
import { SELF_BEST_COMPARE } from "@/constants/logic/compareTarget";
import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import type { BatchRecordCounts } from "@/types/logs/batchDetail";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

const BPICALC_NPM_URL = "https://www.npmjs.com/package/@bpim/bpicalc";

export const LabelWithTooltip = ({
  label,
  tooltipText,
  isSharing,
}: {
  label: string;
  tooltipText?: ReactNode;
  isSharing: boolean;
}) => {
  if (!tooltipText) {
    return (
      <Text leading="1.2" wrap="nowrap" variant="strong" tracking="tighter">
        {label}
      </Text>
    );
  }

  return (
    <Inline gap="md" align="center">
      <Text wrap="nowrap" variant="strong" tracking="tighter">
        {label}
      </Text>
      {!isSharing && <HelpTooltip>{tooltipText}</HelpTooltip>}
    </Inline>
  );
};

export const BatchSummaryCards = ({
  summary,
  recordCounts,
  version,
  onOpenList,
  isSharing,
}: {
  version?: string;
  /** 指定した比較対象を設定して「更新楽曲」タブを開く */
  onOpenList?: (compareVersion: string) => void;
  summary: {
    batchPerformance: number | null;
    newRecords: number;
    updatedScores: number;
  };
  recordCounts?: BatchRecordCounts;
  isSharing: boolean;
}) => {
  const { t } = useTranslation();
  const stats = [
    {
      label: t("logs.summary.batchBpi"),
      value:
        summary.batchPerformance !== null
          ? summary.batchPerformance.toFixed(2)
          : "—",
      icon: PlusCircle,
      color: "text-bpim-primary",
      tooltip: (
        <>
          <p>{t("logs.summary.batchBpi.tooltip")}</p>
          <Inline asChild inline align="center" gap="xs">
            <Text
              href={BPICALC_NPM_URL}
              target="_blank"
              rel="noopener noreferrer"
              hoverUnderline
              variant="inherit"
              as="a"
              weight="medium"
              color="primary"
              marginTop="xs"
            >
              {t("common.bpicalcLink")}
              <ExternalLink className="h-3 w-3" />
            </Text>
          </Inline>
        </>
      ),
    },
    {
      label: t("logs.summary.updated"),
      value: summary.updatedScores,
      icon: PlusCircle,
      color: "text-bpim-warning",
    },
    {
      label: t("logs.summary.newRecords"),
      value: summary.newRecords,
      icon: MusicIcon,
      color: "text-purple-300",
    },
  ];

  const versionIdx = version
    ? (IIDX_VERSIONS as readonly string[]).indexOf(version)
    : -1;
  const previousVersion =
    version !== "INF" && versionIdx > 0 ? IIDX_VERSIONS[versionIdx - 1] : null;
  const recordStats = [
    {
      label: t("logs.summary.selfBestUpdates"),
      value: recordCounts?.selfBestUpdates ?? "-",
      color: "text-bpim-success",
      compareTarget: SELF_BEST_COMPARE,
    },
    {
      label: t("logs.summary.prevVersionOvertakes"),
      value: recordCounts?.prevVersionOvertakes ?? "-",
      color: "text-yellow-400",
      compareTarget: previousVersion,
    },
  ];

  const renderCards = (items: typeof stats | typeof recordStats) =>
    items.map((stat, i) => (
      <DashboardCard
        key={i}
        className="p-3 md:p-5 flex flex-col items-start justify-center gap-1"
      >
        <LabelWithTooltip
          isSharing={isSharing}
          label={stat.label}
          tooltipText={"tooltip" in stat ? stat.tooltip : undefined}
        />
        <Inline gap="md" align="center" justify="between" fullWidth>
          <div
            className={cn(
              "text-2xl font-bold font-mono leading-tight",
              stat.color,
            )}
          >
            {stat.value}
          </div>
          {"compareTarget" in stat && onOpenList && !isSharing && (
            <Button
              variant="outline"
              size="sm"
              borderColor="default"
              background="transparent"
              noShrink
              paddingX="lg"
              disabled={!stat.compareTarget || stat.value === "-"}
              onClick={() => onOpenList(stat.compareTarget!)}
              weight="bold"
            >
              {t("logs.summary.openList")}
            </Button>
          )}
        </Inline>
      </DashboardCard>
    ));

  return (
    <Stack gap="md">
      <Grid gap="md" columns={3}>
        {renderCards(stats)}
      </Grid>
      <Grid gap="md" columns={2}>
        {renderCards(recordStats)}
      </Grid>
    </Stack>
  );
};
