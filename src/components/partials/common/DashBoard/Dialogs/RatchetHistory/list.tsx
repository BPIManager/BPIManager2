import {
  ListMusicIcon,
  CalendarDaysIcon,
  ArrowDownWideNarrowIcon,
  TrendingUpIcon,
  TrendingDownIcon,
} from "lucide-react";
import type { HistoryStep } from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useTranslation } from "@/hooks/common/useTranslation";

import {
  SKILL_COLOR,
  ListGranularity,
  ContributionSortOrder,
  MAX_HISTORY_STEPS,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

export interface ContributionListProps {
  displaySteps: HistoryStep[];
  granularity: ListGranularity;
  sortOrder: ContributionSortOrder;
  historyStepsTruncated: boolean;
  maxAbsRawDelta: number;
  isLoading: boolean;
  ratchetedLabel: string;
  rawTotalLabel: string;
  skillLabel: string;
  setGranularity: (value: ListGranularity) => void;
  setSortOrder: (value: ContributionSortOrder) => void;
  t: ReturnType<typeof useTranslation>["t"];
  tFormat: ReturnType<typeof useTranslation>["tFormat"];
}

/** 変化の内訳（曲単位・日付単位の切り替え、並び替え付き）の一覧。 */
export const ContributionList = ({
  displaySteps,
  granularity,
  sortOrder,
  historyStepsTruncated,
  maxAbsRawDelta,
  isLoading,
  ratchetedLabel,
  rawTotalLabel,
  skillLabel,
  setGranularity,
  setSortOrder,
  t,
  tFormat,
}: ContributionListProps) => {
  return (
    <Flex direction="col" gap={2} padX="lg" padB="lg" padT="xs">
      <Flex
        wrap="wrap"
        align="center"
        justify="between"
        gap={2}
        borderT
        borderColor="bpim-border"
        padT="md"
      >
        <Text as="h4" textStyle="bodyStrong" tone="default">
          {t("dashboard.currentBpi.ratchetHistory.contributionTitle")}
        </Text>
        <Flex align="center" gap={2}>
          <Surface display="flex" variant="outline" overflow="hidden">
            <Button
              shape="square"
              variant={sortOrder === "date" ? "default" : "ghost"}
              size="icon-sm"
              title={t("dashboard.currentBpi.ratchetHistory.sortDate")}
              onClick={() => setSortOrder("date")}
            >
              <Box as={ArrowDownWideNarrowIcon} size={3.5} />
            </Button>
            <Button
              shape="square"
              variant={sortOrder === "impactDesc" ? "default" : "ghost"}
              size="icon-sm"
              title={t(
                "dashboard.currentBpi.ratchetHistory.sortImpactPositive",
              )}
              onClick={() => setSortOrder("impactDesc")}
            >
              <Box as={TrendingUpIcon} size={3.5} />
            </Button>
            <Button
              shape="square"
              variant={sortOrder === "impactAsc" ? "default" : "ghost"}
              size="icon-sm"
              title={t(
                "dashboard.currentBpi.ratchetHistory.sortImpactNegative",
              )}
              onClick={() => setSortOrder("impactAsc")}
            >
              <Box as={TrendingDownIcon} size={3.5} />
            </Button>
          </Surface>
          <Surface display="flex" variant="outline" overflow="hidden">
            <Button
              shape="square"
              variant={granularity === "song" ? "default" : "ghost"}
              size="icon-sm"
              title={t("dashboard.currentBpi.ratchetHistory.granularitySong")}
              onClick={() => setGranularity("song")}
            >
              <Box as={ListMusicIcon} size={3.5} />
            </Button>
            <Button
              shape="square"
              variant={granularity === "date" ? "default" : "ghost"}
              size="icon-sm"
              title={t("dashboard.currentBpi.ratchetHistory.granularityDate")}
              onClick={() => setGranularity("date")}
            >
              <Box as={CalendarDaysIcon} size={3.5} />
            </Button>
          </Surface>
        </Flex>
      </Flex>

      {isLoading ? (
        <Box asChild h={24} w="full">
          <Skeleton />
        </Box>
      ) : displaySteps.length === 0 ? (
        <Text as="p" textStyle="body" tone="muted">
          {t("dashboard.currentBpi.ratchetHistory.contributionEmpty")}
        </Text>
      ) : (
        <Flex direction="col" gap={1.5}>
          {displaySteps.map((step, i) => {
            const hasDelta = step.rawDelta !== null;
            // 線形幅だと外れ値1件に他が埋もれるため平方根スケールで圧縮する
            const barPct =
              hasDelta && maxAbsRawDelta > 0
                ? (Math.sqrt(Math.abs(step.rawDelta as number)) /
                    Math.sqrt(maxAbsRawDelta)) *
                  100
                : 0;
            const isPositive = hasDelta && (step.rawDelta as number) > 0;
            return (
              <Surface
                display="flex"
                padding="sm"
                key={`${step.date}-${step.title}-${i}`}
                align="center"
                gap={3}
              >
                <Flex direction="col" gap={0.5} minW={0} flex={1}>
                  <Text as="p" truncate textStyle="bodyStrong" tone="default">
                    {step.title}
                  </Text>
                  <Text as="p" textStyle="body" tone="muted">
                    {step.date}
                  </Text>
                  <Text as="p" textStyle="body" numeric tone="muted">
                    {ratchetedLabel} {step.bestAfter.toFixed(2)}
                    {step.bestDelta != null && step.bestDelta !== 0 && (
                      <Text
                        ml={1}
                        textStyle="strong"
                        tone={step.bestDelta > 0 ? "success" : "danger"}
                      >
                        ({step.bestDelta > 0 ? "+" : ""}
                        {step.bestDelta.toFixed(2)})
                      </Text>
                    )}
                  </Text>
                  {step.skillAfter != null && (
                    <Text
                      as="p"
                      textStyle="body"
                      numeric
                      style={{ color: SKILL_COLOR }}
                    >
                      {skillLabel} {step.skillAfter.toFixed(3)}
                      {step.skillDelta != null && step.skillDelta !== 0 && (
                        <Text
                          ml={1}
                          textStyle="strong"
                          tone={step.skillDelta > 0 ? "success" : "danger"}
                        >
                          ({step.skillDelta > 0 ? "+" : ""}
                          {step.skillDelta.toFixed(3)})
                        </Text>
                      )}
                    </Text>
                  )}
                </Flex>
                <Flex shrink={0} direction="col" align="end" gap={1}>
                  {step.newExScore !== undefined &&
                    step.newBpi !== undefined && (
                      <Text textStyle="caption" numeric tone="muted">
                        EX {step.newExScore} / BPI {step.newBpi.toFixed(2)}
                      </Text>
                    )}
                  <Text
                    textStyle="bodyStrong"
                    numeric
                    tone={
                      !hasDelta ? "default" : isPositive ? "success" : "danger"
                    }
                  >
                    {rawTotalLabel} {step.rawAfter.toFixed(2)}
                  </Text>
                  {hasDelta ? (
                    <Flex align="center" gap={2}>
                      <Swatch paint="track" h={1.5} w={16} overflow="hidden">
                        <Box
                          h="full"
                          rounded="full"
                          bg={isPositive ? "bpim-success" : "bpim-danger"}
                          style={{ width: `${barPct}%` }}
                        />
                      </Swatch>
                      <Text
                        w={14}
                        textAlign="right"
                        textStyle="bodyStrong"
                        numeric
                        tone={isPositive ? "success" : "danger"}
                      >
                        {isPositive ? "+" : ""}
                        {(step.rawDelta as number).toFixed(2)}
                      </Text>
                    </Flex>
                  ) : (
                    <Text textStyle="label" tone="muted">
                      {t("dashboard.currentBpi.ratchetHistory.initialEntry")}
                    </Text>
                  )}
                </Flex>
              </Surface>
            );
          })}
          {historyStepsTruncated && (
            <Text
              as="p"
              padT="xs"
              textAlign="center"
              textStyle="caption"
              tone="muted"
            >
              {tFormat(
                "dashboard.currentBpi.ratchetHistory.contributionTruncated",
                { count: MAX_HISTORY_STEPS },
              )}
            </Text>
          )}
        </Flex>
      )}
    </Flex>
  );
};
