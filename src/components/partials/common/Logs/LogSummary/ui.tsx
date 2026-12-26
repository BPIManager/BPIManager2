import { ListMusic } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SELF_BEST_COMPARE } from "@/constants/logic/compareTarget";
import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import type { BatchRecordCounts } from "@/types/logs/batchDetail";
import { clickableProps } from "@/utils/common/clickableProps";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import Text from "@/components/ui/complex/layout/box/text";

export const BatchSummaryCards = ({
  summary,
  recordCounts,
  version,
  onOpenList,
  isSharing,
}: {
  version?: string;
  /** 指定した比較対象を上回った曲の一覧を開く */
  onOpenList?: (title: string, compareVersion: string) => void;
  summary: {
    newRecords: number;
    updatedScores: number;
  };
  recordCounts?: BatchRecordCounts;
  isSharing: boolean;
}) => {
  const { t } = useTranslation();
  const versionIdx = version
    ? (IIDX_VERSIONS as readonly string[]).indexOf(version)
    : -1;
  const previousVersion =
    version !== "INF" && versionIdx > 0 ? IIDX_VERSIONS[versionIdx - 1] : null;
  const total = summary.updatedScores + summary.newRecords;

  const rows: {
    label: string;
    count?: number | null;
    /** 「更新リスト」を開くときの比較対象。null は比べる相手が無い */
    compareTarget?: string | null;
  }[] = [
    { label: t("logs.summary.updated"), count: summary.updatedScores },
    { label: t("logs.summary.newRecords"), count: summary.newRecords },
    {
      label: t("logs.summary.selfBestUpdates"),
      count: recordCounts?.selfBestUpdates,
      compareTarget: SELF_BEST_COMPARE,
    },
    {
      label: t("logs.summary.prevVersionOvertakes"),
      count: recordCounts?.prevVersionOvertakes,
      compareTarget: previousVersion,
    },
  ];

  return (
    <DashCard hue="activity" gap={3}>
      <CardLead
        title={t("logs.summary.title")}
        figure={{
          value: String(total),
          unit: t("dashboard.songUnit"),
          label: t("logs.summary.total"),
        }}
      />

      <Grid cols={2} gapX={{ base: 4, md: 8 }} gapY={3}>
        {rows.map((row) => {
          const target = row.compareTarget;
          const canOpen =
            !!target && !!onOpenList && !isSharing && row.count != null;
          return (
            <Surface
              key={row.label}
              {...(canOpen
                ? clickableProps(() => onOpenList(row.label, target))
                : undefined)}
              title={canOpen ? t("logs.summary.openList") : undefined}
              variant="ghost"
              interactive={canOpen}
              display="flex"
              direction="col"
              gap={1}
            >
              <Flex
                direction={{ base: "col", md: "row" }}
                align={{ md: "center" }}
                justify="between"
                gap={{ base: 0, md: 2 }}
              >
                <Flex align="center" gap={1.5} tone="muted">
                  <Text textStyle="bodyStrong">{row.label}</Text>
                  {canOpen && (
                    <Box as={ListMusic} h={3.5} w={3.5} aria-hidden />
                  )}
                </Flex>
                <Flex align="baseline" gap={0.5}>
                  <Text textStyle="title" numeric tone="default">
                    <RollingNumber value={String(row.count ?? "-")} />
                  </Text>
                  {row.count != null && (
                    <Text textStyle="label" tone="muted">
                      {t("dashboard.songUnit")}
                    </Text>
                  )}
                </Flex>
              </Flex>
              <Text display="block" tone="primary">
                <SegmentGauge
                  size="sm"
                  value={total > 0 ? (row.count ?? 0) / total : 0}
                />
              </Text>
            </Surface>
          );
        })}
      </Grid>
    </DashCard>
  );
};
