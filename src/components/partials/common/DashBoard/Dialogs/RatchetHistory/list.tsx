import { Fragment, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls/index";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { buildDateSteps, buildSongSteps, changeOf, sortSteps } from "./derive";
import {
  changeTone,
  displayDate,
  formatChange,
  MAX_HISTORY_STEPS,
  METRIC_DIGITS,
  type ContributionSortOrder,
  type HistoryStep,
  type ListGranularity,
  type RatchetMetric,
} from "./types";

const K = "dashboard.currentBpi.ratchetHistory";

const StepRow = ({
  step,
  metric,
  showDate,
}: {
  step: HistoryStep;
  metric: RatchetMetric;
  /** 日付の見出しでまとめていないとき、行に日付を添える */
  showDate: boolean;
}) => {
  const { t } = useTranslation();
  const change = changeOf(step, metric);
  const after = metric === "skill" ? step.skillAfter : step.rawAfter;
  const newBest = metric === "bpi" && (step.bestDelta ?? 0) >= 0.005;

  return (
    <Flex align="center" gap={3} padY="sm" rule="top">
      <Flex direction="col" gap={0.5} flex={1} minW={0}>
        <Text textStyle="bodyStrong" tone="default" truncate>
          {step.title}
        </Text>
        <Flex
          align="center"
          gapX={3}
          wrap="wrap"
          textStyle="caption"
          numeric
          tone="muted"
        >
          {showDate && <span>{displayDate(step.date)}</span>}
          {step.newExScore !== undefined && step.newBpi !== undefined && (
            <>
              <span>EX {step.newExScore}</span>
              <span>BPI {step.newBpi.toFixed(2)}</span>
            </>
          )}
          {newBest && (
            <Text textStyle="strong" tone="primary">
              {t(`${K}.bestUpdated`)} {step.bestAfter.toFixed(2)}
            </Text>
          )}
        </Flex>
      </Flex>
      <Flex direction="col" align="end" shrink={0} w={16} numeric>
        <Text
          textStyle="heading"
          tone={change === null ? "subtle" : changeTone(change, metric)}
        >
          {change === null ? "-" : formatChange(change, metric)}
        </Text>
        <Text textStyle="caption" tone="muted">
          {after?.toFixed(METRIC_DIGITS[metric]) ?? "-"}
        </Text>
      </Flex>
    </Flex>
  );
};

interface ContributionListProps {
  data?: BpiHistoryItem[];
  isLoading: boolean;
  metric: RatchetMetric;
}

/** 更新ごとの変化の一覧。右の列に、選んでいる値の増減と更新後の値を出す */
export const ContributionList = ({
  data,
  isLoading,
  metric,
}: ContributionListProps) => {
  const { t, tFormat } = useTranslation();
  const [granularity, setGranularity] = useState<ListGranularity>("song");
  const [order, setOrder] = useState<ContributionSortOrder>("date");

  const { steps, truncated } = useMemo(
    () =>
      granularity === "song"
        ? buildSongSteps(data)
        : buildDateSteps(data, tFormat),
    [data, granularity, tFormat],
  );
  const shown = useMemo(
    () => sortSteps(steps, order, metric),
    [steps, order, metric],
  );
  const grouped = granularity === "song" && order === "date";

  return (
    <Flex direction="col" gap={2}>
      <Text as="h3" textStyle="heading" tone="default">
        {t(`${K}.contributionTitle`)}
      </Text>
      <Flex align="center" justify="between" gap={3}>
        <SegmentedControl
          size="sm"
          label={t(`${K}.contributionTitle`)}
          value={granularity}
          onChange={setGranularity}
          options={[
            { value: "song", label: t(`${K}.granularitySong`) },
            { value: "date", label: t(`${K}.granularityDate`) },
          ]}
        />
        <Box w={44} minW={0}>
          <FilterSelect
            label={t(`${K}.contributionTitle`)}
            value={order}
            onValueChange={(v) => setOrder(v as ContributionSortOrder)}
            options={[
              { value: "date", label: t(`${K}.sortDate`) },
              { value: "impactDesc", label: t(`${K}.sortImpactPositive`) },
              { value: "impactAsc", label: t(`${K}.sortImpactNegative`) },
            ]}
          />
        </Box>
      </Flex>

      {isLoading ? (
        <Box asChild h={24} w="full">
          <Skeleton />
        </Box>
      ) : shown.length === 0 ? (
        <Text as="p" textStyle="body" tone="muted">
          {t(`${K}.contributionEmpty`)}
        </Text>
      ) : (
        <div>
          {shown.map((step, i) => (
            <Fragment key={`${step.date}-${step.title}-${i}`}>
              {grouped && step.date !== shown[i - 1]?.date && (
                <Text
                  as="p"
                  textStyle="bodyStrong"
                  numeric
                  tone="muted"
                  padT={i === 0 ? "xs" : "md"}
                  padB="xs"
                >
                  {displayDate(step.date)}
                </Text>
              )}
              <StepRow step={step} metric={metric} showDate={!grouped} />
            </Fragment>
          ))}
          {truncated && (
            <Text
              as="p"
              padT="md"
              textAlign="center"
              textStyle="caption"
              tone="muted"
            >
              {tFormat(`${K}.contributionTruncated`, {
                count: MAX_HISTORY_STEPS,
              })}
            </Text>
          )}
        </div>
      )}
    </Flex>
  );
};
