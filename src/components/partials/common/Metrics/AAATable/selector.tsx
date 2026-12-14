"use client";

import { useState, useEffect } from "react";
import { GroupingMode } from "@/types/metrics/aaa";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import SelectControl from "@/components/ui/complex/filter/select-control";
import RadioChoices from "@/components/ui/complex/filter/radio-choices";
import FilterField from "@/components/ui/complex/filter/filter-field";
import CheckboxChoices, { CheckboxChoice } from "@/components/ui/complex/filter/checkbox-choices";
import { BPI_LEVEL_OPTIONS } from "@/constants/iidx/bpiDifficulties";
import Text from "@/components/ui/complex/typography/text";
import { Input } from "@/components/ui/input";
import { Loader, Pencil } from "lucide-react";
import CustomGoalModal from "./CustomGoalModal";
import { CustomGoalConfig, GoalType, CardDisplay } from "@/types/metrics/aaa";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

function useDistToGoalDraft(
  maxDiffFilter: number | undefined,
  onMaxDiffFilterChange: (v: number | undefined) => void,
) {
  const [draftDiff, setDraftDiff] = useState<string>(
    maxDiffFilter !== undefined ? String(maxDiffFilter) : "",
  );
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    // draftDiffの変更を検知した瞬間にpending表示を出すためのデバウンス起点
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsPending(true);
    const timer = setTimeout(() => {
      const v = draftDiff.trim();
      onMaxDiffFilterChange(v === "" ? undefined : Math.max(0, Number(v)));
      setIsPending(false);
    }, 400);
    return () => clearTimeout(timer);
    // onMaxDiffFilterChangeを依存に含めると親の再レンダーでデバウンスが毎回リセットされるため、draftDiffの変化時のみ再実行する
  }, [draftDiff]); // eslint-disable-line react-hooks/exhaustive-deps

  return { draftDiff, setDraftDiff, isPending };
}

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
  const sections = [
    {
      id: "version",
      label: t("filter.version"),
      className: "min-w-40",
      render: () => (
        <SelectControl
          value={version}
          onValueChange={onVersionChange}
          label={t("filter.version")}
          placeholder={t("filter.versionPlaceholder")}
          tone="background"
          className="h-8 bg-bpim-bg/20 text-xs"
          itemClassName="text-xs"
          options={versionsNonDisabledCollection}
        />
      ),
    },
    {
      id: "level",
      label: t("filter.level"),
      render: () => (
        <RadioChoices
          label={t("filter.level")}
          value={String(level)}
          onValueChange={(value) => onLevelChange(Number(value))}
          options={BPI_LEVEL_OPTIONS}
        />
      ),
    },
    {
      id: "goal",
      label: t("aaa.filter.goal"),
      render: () => {
        const customLabel = (() => {
          if (!customGoal) return null;
          if (customGoal.type === "percentage")
            return `${Math.round(customGoal.ratio * 1000) / 10}%`;
          const offsetStr =
            customGoal.offset !== 0
              ? `${customGoal.offset > 0 ? "+" : ""}${customGoal.offset}`
              : "";
          return `${customGoal.label}${offsetStr}`;
        })();

        return (
          <>
            <RadioChoices
              label={t("aaa.filter.goal")}
              value={goal}
              onValueChange={(value) => {
                if (value === "custom" && !customGoal) setModalOpen(true);
                onGoalChange(value);
              }}
              options={[
                { value: "aaa", label: "AAA" },
                { value: "maxMinus", label: "MAX-" },
                {
                  value: "custom",
                  label: (
                    <>
                      {t("aaa.filter.goal.custom")}
                      {customLabel && (
                        <Text variant="inherit" color="muted" family="mono" marginStart="xs">
                          ({customLabel})
                        </Text>
                      )}
                    </>
                  ),
                },
              ]}
            />
            {goal === "custom" && (
              <Button
                variant="unstyled"
                radius="control"
                type="button"
                onClick={() => setModalOpen(true)}
                textSize="10px"
                foreground="muted"
                borderSide="all"
                borderColor="default"
                hoverBorderColor="primary"
                hoverForeground="text"
                transition="colors"
                whitespace="nowrap"
                marginLeft="md"
                display="flex"
                noShrink
                align="center"
                gap="xs"
                paddingX="sm"
                paddingY="micro"
                weight="bold"
              >
                <Pencil className="h-2.5 w-2.5" />
                {t("common.edit")}
              </Button>
            )}
            <CustomGoalModal
              open={modalOpen}
              onOpenChange={setModalOpen}
              initial={customGoal}
              onSave={onCustomGoalChange}
            />
          </>
        );
      },
    },
    {
      id: "grouping",
      label: t("filter.groupBy"),
      render: () => (
        <RadioChoices
          label={t("filter.groupBy")}
          value={groupingMode}
          onValueChange={onGroupingModeChange}
          options={[
            { value: "target", label: t("aaa.filter.grouping.target") },
            { value: "self", label: t("aaa.filter.grouping.myScore") },
          ]}
        />
      ),
    },
    {
      id: "achievement",
      label: t("aaa.filter.achievement"),
      render: () => (
        <Inline height="8" gap="xl" align="center">
          {[
            {
              id: "above",
              label: "+",
              checked: showAbove,
              onChange: onShowAboveChange,
            },
            {
              id: "below",
              label: "-",
              checked: showBelow,
              onChange: onShowBelowChange,
            },
          ].map((item) => (
            <CheckboxChoice
              key={item.id}
              label={<Text variant="inherit" family="mono">{item.label}</Text>}
              checked={item.checked}
              onToggle={() => item.onChange(!item.checked)}
            />
          ))}
        </Inline>
      ),
    },
    {
      id: "distToGoal",
      label: t("aaa.filter.distToGoal"),
      render: () => (
        <Inline height="8" gap="sm" align="center">
          <div className="relative">
            <Input
              type="number"
              min={0}
              placeholder=""
              value={draftDiff}
              onChange={(e) => setDraftDiff(e.target.value)}
              className="h-8 w-24 border-bpim-border bg-bpim-bg/20 pr-6 text-xs text-bpim-text placeholder:text-bpim-muted focus-visible:ring-blue-500"
            />
            {isPending && (
              <Loader className="absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin text-bpim-muted" />
            )}
          </div>
          <Text variant="muted-strong-small">
            {t("aaa.filter.distToGoal.unit")}
          </Text>
        </Inline>
      ),
    },
    {
      id: "cardDisplay",
      label: t("aaa.filter.cardDisplay"),
      render: () => (
        <RadioChoices
          label={t("aaa.filter.cardDisplay")}
          value={cardDisplay}
          onValueChange={onCardDisplayChange}
          options={[
            { value: "bpi", label: "BPI" },
            { value: "exScore", label: t("sort.exScore") },
          ]}
        />
      ),
    },
    {
      id: "radar",
      label: t("filter.radarCategory"),
      render: () => (
        <CheckboxChoices
          options={ALL_RADAR_CATEGORIES.map((value) => ({
            value,
            label: <Text variant="inherit" style={{ color: RADAR_COLORS[value] }}>{value}</Text>,
          }))}
          selected={radarCategories}
          onToggle={(value) => onRadarCategoriesChange(
            radarCategories.includes(value)
              ? radarCategories.filter((category) => category !== value)
              : [...radarCategories, value],
          )}
        />
      ),
    },
  ];

  const renderSection = (id: string) => {
    const section = sections.find((s) => s.id === id)!;
    return (
      <FilterField label={section.label} className={section.className}>
        <Inline gap="md" wrap align="center">{section.render()}</Inline>
      </FilterField>
    );
  };

  const row = "flex flex-wrap items-start gap-x-8 gap-y-3 md:contents";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-bpim-border bg-bpim-bg/40 p-4 md:flex-row md:flex-wrap md:items-start md:gap-x-10 md:gap-y-6">
      <div className={row}>
        {renderSection("version")}
        {renderSection("level")}
      </div>
      {renderSection("goal")}
      <div className={row}>
        {renderSection("grouping")}
        {renderSection("achievement")}
      </div>
      <div className={row}>
        {renderSection("distToGoal")}
        {renderSection("cardDisplay")}
      </div>
      {renderSection("radar")}
    </div>
  );
};

export default AAATableFilter;
