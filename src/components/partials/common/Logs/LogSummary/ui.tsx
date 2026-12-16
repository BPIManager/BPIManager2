import { ReactNode } from "react";
import { PlusCircle, MusicIcon, ExternalLink } from "lucide-react";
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
import Text from "@/components/ui/complex/layout/box/text";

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
      <Text
        fontSize="sm"
        fontWeight="bold"
        color="bpim-text"
        leading="[1.2]"
        whitespace="nowrap"
      >
        {label}
      </Text>
    );
  }

  return (
    <Flex align="center" gap={2}>
      <Text
        fontSize="sm"
        fontWeight="bold"
        color="bpim-text"
        whitespace="nowrap"
      >
        {label}
      </Text>
      {!isSharing && <HelpTooltip>{tooltipText}</HelpTooltip>}
    </Flex>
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
          <Flex
            as="a"
            inline
            href={BPICALC_NPM_URL}
            target="_blank"
            rel="noopener noreferrer"
            mt={1}
            align="center"
            gap={1}
            fontWeight="medium"
            color="bpim-primary"
            _hover={{ underline: true }}
          >
            {t("common.bpicalcLink")}
            <Box as={ExternalLink} h={3} w={3} />
          </Flex>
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
      <Flex
        asChild
        key={i}
        p={{ base: 3, md: 5 }}
        direction="col"
        align="start"
        justify="center"
        gap={1}
      >
        <DashCard>
          <LabelWithTooltip
            isSharing={isSharing}
            label={stat.label}
            tooltipText={"tooltip" in stat ? stat.tooltip : undefined}
          />
          <Flex w="full" align="center" justify="between" gap={2}>
            <Box
              fontSize="2xl"
              fontWeight="bold"
              fontFamily="mono"
              leading="tight"
              className={stat.color}
            >
              {stat.value}
            </Box>
            {"compareTarget" in stat && onOpenList && !isSharing && (
              <Box
                asChild
                h={7}
                shrink={0}
                rounded="full"
                borderColor="bpim-border"
                bg="transparent"
                px={3}
                fontSize="xs"
                fontWeight="bold"
              >
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!stat.compareTarget || stat.value === "-"}
                  onClick={() => onOpenList(stat.compareTarget!)}
                >
                  {t("logs.summary.openList")}
                </Button>
              </Box>
            )}
          </Flex>
        </DashCard>
      </Flex>
    ));

  return (
    <Flex direction="col" gap={4}>
      <Grid cols={3} gap={4}>
        {renderCards(stats)}
      </Grid>
      <Grid cols={2} gap={4}>
        {renderCards(recordStats)}
      </Grid>
    </Flex>
  );
};
