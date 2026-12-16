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
    <Box px={4} pb={4} pt={1}>
      <Flex
        mb={2}
        wrap="wrap"
        align="center"
        justify="between"
        gap={2}
        borderT
        borderColor="bpim-border"
        pt={3}
      >
        <Text as="h4" textStyle="bodyStrong" tone="default">
          {t("dashboard.currentBpi.ratchetHistory.contributionTitle")}
        </Text>
        <Flex align="center" gap={2}>
          <Flex overflow="hidden" rounded border borderColor="bpim-border">
            <Box asChild rounded="none">
              <Button
                variant={sortOrder === "date" ? "default" : "ghost"}
                size="icon-sm"
                title={t("dashboard.currentBpi.ratchetHistory.sortDate")}
                onClick={() => setSortOrder("date")}
              >
                <Box as={ArrowDownWideNarrowIcon} size={3.5} />
              </Button>
            </Box>
            <Box asChild rounded="none">
              <Button
                variant={sortOrder === "impactDesc" ? "default" : "ghost"}
                size="icon-sm"
                title={t(
                  "dashboard.currentBpi.ratchetHistory.sortImpactPositive",
                )}
                onClick={() => setSortOrder("impactDesc")}
              >
                <Box as={TrendingUpIcon} size={3.5} />
              </Button>
            </Box>
            <Box asChild rounded="none">
              <Button
                variant={sortOrder === "impactAsc" ? "default" : "ghost"}
                size="icon-sm"
                title={t(
                  "dashboard.currentBpi.ratchetHistory.sortImpactNegative",
                )}
                onClick={() => setSortOrder("impactAsc")}
              >
                <Box as={TrendingDownIcon} size={3.5} />
              </Button>
            </Box>
          </Flex>
          <Flex overflow="hidden" rounded border borderColor="bpim-border">
            <Box asChild rounded="none">
              <Button
                variant={granularity === "song" ? "default" : "ghost"}
                size="icon-sm"
                title={t("dashboard.currentBpi.ratchetHistory.granularitySong")}
                onClick={() => setGranularity("song")}
              >
                <Box as={ListMusicIcon} size={3.5} />
              </Button>
            </Box>
            <Box asChild rounded="none">
              <Button
                variant={granularity === "date" ? "default" : "ghost"}
                size="icon-sm"
                title={t("dashboard.currentBpi.ratchetHistory.granularityDate")}
                onClick={() => setGranularity("date")}
              >
                <Box as={CalendarDaysIcon} size={3.5} />
              </Button>
            </Box>
          </Flex>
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
              <Flex
                key={`${step.date}-${step.title}-${i}`}
                align="center"
                gap={3}
                rounded="lg"
                border
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                px={3}
                py={2}
              >
                <Box minW={0} flex={1}>
                  <Text as="p" truncate textStyle="bodyStrong" tone="default">
                    {step.title}
                  </Text>
                  <Text as="p" textStyle="body" tone="muted">
                    {step.date}
                  </Text>
                  <Text as="p" mt={0.5} textStyle="body" numeric tone="muted">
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
                      mt={0.5}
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
                </Box>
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
                      <Box
                        h={1.5}
                        w={16}
                        overflow="hidden"
                        rounded="full"
                        bg="bpim-overlay/40"
                      >
                        <Box
                          h="full"
                          rounded="full"
                          bg={isPositive ? "bpim-success" : "bpim-danger"}
                          style={{ width: `${barPct}%` }}
                        />
                      </Box>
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
              </Flex>
            );
          })}
          {historyStepsTruncated && (
            <Text
              as="p"
              pt={1}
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
    </Box>
  );
};
