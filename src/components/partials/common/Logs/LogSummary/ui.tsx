import { ExternalLink } from "lucide-react";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Button } from "@/components/ui/button";
import { SELF_BEST_COMPARE } from "@/constants/logic/compareTarget";
import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import type { BatchRecordCounts } from "@/types/logs/batchDetail";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import { segmentUnit } from "@/utils/chart/segmentUnit";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const BPICALC_NPM_URL = "https://www.npmjs.com/package/@bpim/bpicalc";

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
  const versionIdx = version
    ? (IIDX_VERSIONS as readonly string[]).indexOf(version)
    : -1;
  const previousVersion =
    version !== "INF" && versionIdx > 0 ? IIDX_VERSIONS[versionIdx - 1] : null;
  const total = summary.updatedScores + summary.newRecords;
  const perBlock = segmentUnit(total);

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
          aside: [
            {
              label: (
                <Flex align="center" justify="end" gap={1}>
                  {t("logs.summary.batchBpi")}
                  {!isSharing && (
                    <HelpTooltip>
                      <p>{t("logs.summary.batchBpi.tooltip")}</p>
                      <TextLink
                        href={BPICALC_NPM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        mt={1}
                        align="center"
                        gap={1}
                        tone="primary"
                      >
                        {t("common.bpicalcLink")}
                        <Box as={ExternalLink} h={3} w={3} />
                      </TextLink>
                    </HelpTooltip>
                  )}
                </Flex>
              ),
              value:
                summary.batchPerformance !== null
                  ? summary.batchPerformance.toFixed(2)
                  : "—",
            },
          ],
        }}
      />

      <Grid cols={{ base: 1, sm: 2 }} gapX={8} gapY={3}>
        {rows.map((row) => (
          <Flex key={row.label} direction="col" gap={1}>
            <Flex align="center" justify="between" gap={2} minH={7}>
              <Text textStyle="bodyStrong" tone="muted">
                {row.label}
              </Text>
              <Flex align="center" gap={3}>
                {row.compareTarget !== undefined &&
                  onOpenList &&
                  !isSharing && (
                    <Box asChild h={7} shrink={0} textStyle="bodyStrong">
                      <Button
                        shape="pill"
                        variant="outline"
                        size="sm"
                        disabled={!row.compareTarget || row.count == null}
                        onClick={() => onOpenList(row.compareTarget!)}
                      >
                        {t("logs.summary.openList")}
                      </Button>
                    </Box>
                  )}
                {/* 桁数が違っても行ごとのボタンが揃うよう、4 桁分の幅を取る */}
                <Text
                  minW={10}
                  textAlign="right"
                  textStyle="title"
                  numeric
                  tone="default"
                >
                  {row.count ?? "-"}
                </Text>
              </Flex>
            </Flex>
            <Text display="block" tone="primary">
              <SegmentGauge
                size="sm"
                segments={Math.max(total / perBlock, 1)}
                value={total > 0 ? (row.count ?? 0) / total : 0}
              />
            </Text>
          </Flex>
        ))}
      </Grid>
    </DashCard>
  );
};
