"use client";

import { useState, useEffect } from "react";
import { GroupingMode } from "@/types/metrics/aaa";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Text from "@/components/ui/complex/typography/text";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import CustomGoalModal from "./CustomGoalModal";
import { CustomGoalConfig, GoalType, CardDisplay } from "@/types/metrics/aaa";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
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
      label: t("aaa.filter.version"),
      className: "min-w-40",
      render: () => (
        <Select value={version} onValueChange={onVersionChange}>
          <SelectTrigger className="h-8 border-bpim-border bg-bpim-bg/20 text-xs text-bpim-text focus:ring-blue-500">
            <SelectValue placeholder="Version" />
          </SelectTrigger>
          <SelectContent className="border-bpim-border bg-bpim-bg">
            {versionsNonDisabledCollection.map((v) => (
              <SelectItem key={v.value} value={v.value} className="text-xs">
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      id: "level",
      label: t("aaa.filter.level"),
      render: () => (
        <RadioGroup
          value={level.toString()}
          onValueChange={(v) => onLevelChange(Number(v))}
          className="flex h-8 items-center gap-4"
        >
          {[11, 12].map((lv) => (
            <Inline key={lv} gap="sm" align="center">
              <RadioGroupItem
                value={lv.toString()}
                id={`level-${lv}`}
                className="border-bpim-primary text-bpim-text"
              />
              <Text
                as="label"
                htmlFor={`level-${lv}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
              >
                ☆{lv}
              </Text>
            </Inline>
          ))}
        </RadioGroup>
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
            <RadioGroup
              value={goal}
              onValueChange={(v) => {
                if (v === "custom" && !customGoal) {
                  setModalOpen(true);
                }
                onGoalChange(v as GoalType);
              }}
              className="flex h-8 items-center gap-4"
            >
              {[
                { id: "aaa", label: "AAA" },
                { id: "maxMinus", label: "MAX-" },
                { id: "custom", label: t("aaa.filter.goal.custom") },
              ].map((g) => (
                <Inline key={g.id} gap="sm" align="center">
                  <RadioGroupItem
                    value={g.id}
                    id={`goal-${g.id}`}
                    className="border-bpim-primary text-bpim-text"
                  />
                  <Text
                    as="label"
                    htmlFor={`goal-${g.id}`}
                    cursor="pointer"
                    size="xs"
                    weight="bold"
                    color="text"
                  >
                    {g.label}
                    {g.id === "custom" && customLabel && (
                      <Text
                        variant="inherit"
                        color="muted"
                        family="mono"
                        marginStart="xs"
                      >
                        ({customLabel})
                      </Text>
                    )}
                  </Text>
                </Inline>
              ))}
            </RadioGroup>
            {goal === "custom" && (
              <Button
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
      label: t("aaa.filter.grouping"),
      render: () => (
        <RadioGroup
          value={groupingMode}
          onValueChange={(v) => onGroupingModeChange(v as GroupingMode)}
          className="flex h-8 items-center gap-4"
        >
          {[
            { id: "target", label: t("aaa.filter.grouping.target") },
            { id: "self", label: t("aaa.filter.grouping.myScore") },
          ].map((m) => (
            <Inline key={m.id} gap="sm" align="center">
              <RadioGroupItem
                value={m.id}
                id={`mode-${m.id}`}
                className="border-bpim-primary text-bpim-text"
              />
              <Text
                as="label"
                htmlFor={`mode-${m.id}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
              >
                {m.label}
              </Text>
            </Inline>
          ))}
        </RadioGroup>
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
            <Inline key={item.id} gap="sm" align="center">
              <Checkbox
                id={`filter-${item.id}`}
                checked={item.checked}
                onCheckedChange={(v) => item.onChange(v === true)}
                className="border-bpim-primary data-[state=checked]:bg-bpim-primary data-[state=checked]:border-bpim-primary"
              />
              <Text
                as="label"
                htmlFor={`filter-${item.id}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
                family="mono"
              >
                {item.label}
              </Text>
            </Inline>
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
        <RadioGroup
          value={cardDisplay}
          onValueChange={(v) => onCardDisplayChange(v as CardDisplay)}
          className="flex h-8 items-center gap-4"
        >
          {[
            { id: "bpi", label: "BPI" },
            { id: "exScore", label: t("sort.exScore") },
          ].map((m) => (
            <Inline key={m.id} gap="sm" align="center">
              <RadioGroupItem
                value={m.id}
                id={`card-${m.id}`}
                className="border-bpim-primary text-bpim-text"
              />
              <Text
                as="label"
                htmlFor={`card-${m.id}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
              >
                {m.label}
              </Text>
            </Inline>
          ))}
        </RadioGroup>
      ),
    },
    {
      id: "radar",
      label: t("filter.radarCategory"),
      render: () => (
        <Inline gapX="xl" gapY="md" wrap align="stretch">
          {ALL_RADAR_CATEGORIES.map((cat) => {
            const toggle = () => {
              const next = radarCategories.includes(cat)
                ? radarCategories.filter((c) => c !== cat)
                : [...radarCategories, cat];
              onRadarCategoriesChange(next);
            };
            return (
              <Inline key={cat} gap="sm" align="center">
                <Checkbox
                  id={`aaa-radar-${cat}`}
                  checked={radarCategories.includes(cat)}
                  onCheckedChange={toggle}
                  className="border-bpim-primary data-[state=checked]:bg-bpim-primary data-[state=checked]:border-bpim-primary"
                />
                <Text
                  as="label"
                  htmlFor={`aaa-radar-${cat}`}
                  cursor="pointer"
                  style={{ color: RADAR_COLORS[cat] }}
                  size="xs"
                  weight="bold"
                >
                  {cat}
                </Text>
              </Inline>
            );
          })}
        </Inline>
      ),
    },
  ];

  const renderSection = (id: string) => {
    const section = sections.find((s) => s.id === id)!;
    return (
      <div key={id} className={cn("flex flex-col gap-2", section.className)}>
        <Text
          paddingX="xs"
          variant="inherit"
          size="10px"
          weight="black"
          color="muted"
          tracking="widest"
          transform="uppercase"
        >
          {section.label}
        </Text>
        <Inline gap="none" align="center">
          {section.render()}
        </Inline>
      </div>
    );
  };

  const row = "flex flex-wrap items-start gap-x-8 gap-y-3";

  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/40 p-4 shadow-sm backdrop-blur-md">
      <Stack mdDisplay="hidden" gap="xl">
        <div className={row}>
          {renderSection("version")}
          {renderSection("level")}
        </div>
        <div>{renderSection("goal")}</div>
        <div className={row}>
          {renderSection("grouping")}
          {renderSection("achievement")}
        </div>
        <div className={row}>
          {renderSection("distToGoal")}
          {renderSection("cardDisplay")}
        </div>
        <div>{renderSection("radar")}</div>
      </Stack>
      <div className="hidden md:flex md:flex-wrap md:items-start md:gap-x-10 md:gap-y-6">
        {sections.map((section) => (
          <div
            key={section.label}
            className={cn("flex flex-col gap-2", section.className)}
          >
            <Text
              paddingX="xs"
              variant="inherit"
              size="10px"
              weight="black"
              color="muted"
              tracking="widest"
              transform="uppercase"
            >
              {section.label}
            </Text>
            <Inline gap="none" align="center">
              {section.render()}
            </Inline>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AAATableFilter;
