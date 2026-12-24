"use client";

import { useState } from "react";
import { GroupingMode } from "@/types/metrics/aaa";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { Input } from "@/components/ui/input";
import { Loader, Pencil } from "lucide-react";
import CustomGoalModal from "./CustomGoalModal";
import { CustomGoalConfig, GoalType, CardDisplay } from "@/types/metrics/aaa";
import { useDistToGoalDraft } from "@/hooks/metrics/useDistToGoalDraft";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ALL_RADAR_CATEGORIES } from "@/constants/iidx/radars";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import Grid from "@/components/ui/complex/layout/box/grid";
import ScrollStrip from "@/components/ui/complex/layout/scroll-strip/scroll-strip";
import { Button } from "@/components/ui/button";
import type { RadarCategory } from "@/types/stats/radar";
import { toggleArrayItem } from "@/hooks/common/useToggleArray";
import {
  FilterCheckboxGroup,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";

interface Props {
  version: { value: string; onChange: (v: string) => void };
  level: { value: number; onChange: (l: number) => void };
  goal: {
    value: GoalType;
    onChange: (g: GoalType) => void;
    custom: CustomGoalConfig | null;
    onCustomChange: (config: CustomGoalConfig) => void;
  };
  grouping: { value: GroupingMode; onChange: (m: GroupingMode) => void };
  achievement: {
    showAbove: boolean;
    onShowAboveChange: (v: boolean) => void;
    showBelow: boolean;
    onShowBelowChange: (v: boolean) => void;
  };
  distToGoal: {
    maxDiffFilter: number | undefined;
    onMaxDiffFilterChange: (v: number | undefined) => void;
  };
  cardDisplay: { value: CardDisplay; onChange: (v: CardDisplay) => void };
  radar: { value: string[]; onChange: (v: string[]) => void };
}

const AAATableFilter = ({
  version: versionProp,
  level: levelProp,
  goal: goalProp,
  grouping,
  achievement,
  distToGoal,
  cardDisplay: cardDisplayProp,
  radar,
}: Props) => {
  const { value: version, onChange: onVersionChange } = versionProp;
  const { value: level, onChange: onLevelChange } = levelProp;
  const {
    value: goal,
    onChange: onGoalChange,
    custom: customGoal,
    onCustomChange: onCustomGoalChange,
  } = goalProp;
  const { value: groupingMode, onChange: onGroupingModeChange } = grouping;
  const { showAbove, onShowAboveChange, showBelow, onShowBelowChange } =
    achievement;
  const { maxDiffFilter, onMaxDiffFilterChange } = distToGoal;
  const { value: cardDisplay, onChange: onCardDisplayChange } = cardDisplayProp;
  const { value: radarCategories, onChange: onRadarCategoriesChange } = radar;
  const { t } = useTranslation();
  const [modalOpen, setModalOpen] = useState(false);
  const { draftDiff, setDraftDiff, isPending } = useDistToGoalDraft(
    maxDiffFilter,
    onMaxDiffFilterChange,
  );
  const goalLabel = (() => {
    if (!customGoal) return t("aaa.filter.goal.custom");
    if (customGoal.type === "percentage")
      return `${Math.round(customGoal.ratio * 1000) / 10}%`;
    const { label, offset } = customGoal;
    return `${label}${offset > 0 ? "+" : ""}${offset || ""}`;
  })();
  const named = (name: string, value: string) => `${name}: ${value}`;

  return (
    <Flex direction="col" gap={2}>
      <Grid cols={{ base: 2, md: 3, lg: 6 }} gap={2}>
        <FilterSelect
          label={t("filter.label.version")}
          value={version}
          onValueChange={onVersionChange}
          options={versionsNonDisabledCollection}
        />
        <FilterSelect
          label={t("filter.label.level")}
          value={String(level)}
          onValueChange={(v) => onLevelChange(Number(v))}
          options={["12", "11"].map((lv) => ({ value: lv, label: `☆${lv}` }))}
        />
        <Flex gap={1}>
          <Box flex={1} minW={0}>
            <FilterSelect
              label={t("aaa.filter.goal")}
              value={goal}
              onValueChange={(v) => {
                if (v === "custom" && !customGoal) setModalOpen(true);
                onGoalChange(v as GoalType);
              }}
              options={[
                { value: "aaa", label: named(t("aaa.filter.goal"), "AAA") },
                {
                  value: "maxMinus",
                  label: named(t("aaa.filter.goal"), "MAX-"),
                },
                {
                  value: "custom",
                  label: named(t("aaa.filter.goal"), goalLabel),
                },
              ]}
            />
          </Box>
          {goal === "custom" && (
            <Button
              variant="outline"
              size="icon-lg"
              aria-label={t("common.edit")}
              onClick={() => setModalOpen(true)}
            >
              <Box as={Pencil} h={4} w={4} />
            </Button>
          )}
        </Flex>
        <FilterSelect
          label={t("aaa.filter.grouping")}
          value={groupingMode}
          onValueChange={(v) => onGroupingModeChange(v as GroupingMode)}
          options={[
            {
              value: "target",
              label: named(
                t("aaa.filter.sort"),
                t("aaa.filter.grouping.target"),
              ),
            },
            {
              value: "self",
              label: named(
                t("aaa.filter.sort"),
                t("aaa.filter.grouping.myScore"),
              ),
            },
          ]}
        />
        <FilterSelect
          label={t("aaa.filter.cardDisplay")}
          value={cardDisplay}
          onValueChange={(v) => onCardDisplayChange(v as CardDisplay)}
          options={[
            { value: "bpi", label: named(t("aaa.filter.show"), "BPI") },
            {
              value: "exScore",
              label: named(t("aaa.filter.show"), t("sort.exScore")),
            },
          ]}
        />
        <Box position="relative">
          <Box asChild h={9} w="full" textStyle="body" tone="default">
            <Input
              type="number"
              min={0}
              aria-label={t("aaa.filter.distToGoal")}
              placeholder={t("aaa.filter.within")}
              value={draftDiff}
              onChange={(e) => setDraftDiff(e.target.value)}
            />
          </Box>
          {isPending && (
            <InlineSpinner
              icon={Loader}
              size="xs"
              position="absolute"
              right={3}
              top="1/2"
              translateY="-1/2"
              tone="muted"
            />
          )}
        </Box>
      </Grid>
      <Flex align="center" minH={8}>
        <FilterCheckboxGroup
          inline
          label={t("aaa.filter.achievement")}
          items={["above", "below"]}
          selected={[
            ...(showAbove ? ["above"] : []),
            ...(showBelow ? ["below"] : []),
          ]}
          onToggle={(v) =>
            v === "above"
              ? onShowAboveChange(!showAbove)
              : onShowBelowChange(!showBelow)
          }
          getLabel={(v) =>
            t(v === "above" ? "aaa.filter.achieved" : "aaa.filter.unachieved")
          }
        />
      </Flex>
      <ScrollStrip>
        <FilterCheckboxGroup
          inline
          label={t("filter.radarCategory")}
          items={[...ALL_RADAR_CATEGORIES]}
          selected={radarCategories as RadarCategory[]}
          onToggle={(cat) =>
            onRadarCategoriesChange(toggleArrayItem(radarCategories, cat))
          }
        />
      </ScrollStrip>
      <CustomGoalModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initial={customGoal}
        onSave={onCustomGoalChange}
      />
    </Flex>
  );
};

export default AAATableFilter;
