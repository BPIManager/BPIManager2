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
import { cn } from "@/lib/utils";

import {
  SKILL_COLOR,
  ListGranularity,
  ContributionSortOrder,
  MAX_HISTORY_STEPS,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <div className="px-4 pb-4 pt-1">
      <Inline
        borderSide="top"
        paddingTop="lg"
        gap="md"
        wrap
        align="center"
        justify="between"
        border="default"
        marginBottom="md"
      >
        <Text as="h4" variant="strong-small">
          {t("dashboard.currentBpi.ratchetHistory.contributionTitle")}
        </Text>
        <Inline gap="md" align="center">
          <Inline
            overflow="hidden"
            radius="base"
            gap="none"
            align="stretch"
            border="default"
          >
            <Button
              variant={sortOrder === "date" ? "default" : "ghost"}
              size="icon-sm"
              title={t("dashboard.currentBpi.ratchetHistory.sortDate")}
              onClick={() => setSortOrder("date")}
            >
              <ArrowDownWideNarrowIcon className="size-3.5" />
            </Button>
            <Button
              variant={sortOrder === "impactDesc" ? "default" : "ghost"}
              size="icon-sm"
              title={t(
                "dashboard.currentBpi.ratchetHistory.sortImpactPositive",
              )}
              onClick={() => setSortOrder("impactDesc")}
            >
              <TrendingUpIcon className="size-3.5" />
            </Button>
            <Button
              variant={sortOrder === "impactAsc" ? "default" : "ghost"}
              size="icon-sm"
              title={t(
                "dashboard.currentBpi.ratchetHistory.sortImpactNegative",
              )}
              onClick={() => setSortOrder("impactAsc")}
            >
              <TrendingDownIcon className="size-3.5" />
            </Button>
          </Inline>
          <Inline
            overflow="hidden"
            radius="base"
            gap="none"
            align="stretch"
            border="default"
          >
            <Button
              variant={granularity === "song" ? "default" : "ghost"}
              size="icon-sm"
              title={t("dashboard.currentBpi.ratchetHistory.granularitySong")}
              onClick={() => setGranularity("song")}
            >
              <ListMusicIcon className="size-3.5" />
            </Button>
            <Button
              variant={granularity === "date" ? "default" : "ghost"}
              size="icon-sm"
              title={t("dashboard.currentBpi.ratchetHistory.granularityDate")}
              onClick={() => setGranularity("date")}
            >
              <CalendarDaysIcon className="size-3.5" />
            </Button>
          </Inline>
        </Inline>
      </Inline>

      {isLoading ? (
        <Skeleton className="h-24 w-full" />
      ) : displaySteps.length === 0 ? (
        <Text as="p" variant="supporting">
          {t("dashboard.currentBpi.ratchetHistory.contributionEmpty")}
        </Text>
      ) : (
        <Stack gap="sm">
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
              <Inline
                key={`${step.date}-${step.title}-${i}`}
                gap="lg"
                align="center"
                radius="lg"
                border="default"
                surface="subtle"
                paddingX="lg"
                paddingY="md"
              >
                <div className="min-w-0 flex-1">
                  <Text as="p" variant="strong-small" truncate>
                    {step.title}
                  </Text>
                  <Text as="p" variant="supporting">
                    {step.date}
                  </Text>
                  <Text
                    as="p"
                    variant="supporting"
                    family="mono"
                    marginTop="micro"
                  >
                    {ratchetedLabel} {step.bestAfter.toFixed(2)}
                    {step.bestDelta != null && step.bestDelta !== 0 && (
                      <Text
                        variant="inherit"
                        as="span"
                        className={cn(
                          "ml-1 font-bold",
                          step.bestDelta > 0
                            ? "text-bpim-success"
                            : "text-bpim-danger",
                        )}
                      >
                        ({step.bestDelta > 0 ? "+" : ""}
                        {step.bestDelta.toFixed(2)})
                      </Text>
                    )}
                  </Text>
                  {step.skillAfter != null && (
                    <Text
                      style={{ color: SKILL_COLOR }}
                      variant="inherit"
                      as="p"
                      size="xs"
                      family="mono"
                      marginTop="micro"
                    >
                      {skillLabel} {step.skillAfter.toFixed(3)}
                      {step.skillDelta != null && step.skillDelta !== 0 && (
                        <Text
                          variant="inherit"
                          as="span"
                          className={cn(
                            "ml-1 font-bold",
                            step.skillDelta > 0
                              ? "text-bpim-success"
                              : "text-bpim-danger",
                          )}
                        >
                          ({step.skillDelta > 0 ? "+" : ""}
                          {step.skillDelta.toFixed(3)})
                        </Text>
                      )}
                    </Text>
                  )}
                </div>
                <Stack gap="xs" align="end" noShrink>
                  {step.newExScore !== undefined &&
                    step.newBpi !== undefined && (
                      <Text variant="caption" family="mono">
                        EX {step.newExScore} / BPI {step.newBpi.toFixed(2)}
                      </Text>
                    )}
                  <Text
                    variant="inherit"
                    as="span"
                    className={cn(
                      "font-mono text-xs font-bold",
                      !hasDelta
                        ? "text-bpim-text"
                        : isPositive
                          ? "text-bpim-success"
                          : "text-bpim-danger",
                    )}
                  >
                    {rawTotalLabel} {step.rawAfter.toFixed(2)}
                  </Text>
                  {hasDelta ? (
                    <Inline gap="md" align="center">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-bpim-overlay/40">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            isPositive ? "bg-bpim-success" : "bg-bpim-danger",
                          )}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                      <Text
                        variant="inherit"
                        as="span"
                        className={cn(
                          "w-14 text-right font-mono text-xs font-bold",
                          isPositive ? "text-bpim-success" : "text-bpim-danger",
                        )}
                      >
                        {isPositive ? "+" : ""}
                        {(step.rawDelta as number).toFixed(2)}
                      </Text>
                    </Inline>
                  ) : (
                    <Text
                      variant="inherit"
                      size="10px"
                      weight="bold"
                      color="muted"
                    >
                      {t("dashboard.currentBpi.ratchetHistory.initialEntry")}
                    </Text>
                  )}
                </Stack>
              </Inline>
            );
          })}
          {historyStepsTruncated && (
            <Text className="pt-1" as="p" variant="caption" align="center">
              {tFormat(
                "dashboard.currentBpi.ratchetHistory.contributionTruncated",
                { count: MAX_HISTORY_STEPS },
              )}
            </Text>
          )}
        </Stack>
      )}
    </div>
  );
};
