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
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader, Pencil } from "lucide-react";
import CustomGoalModal from "./CustomGoalModal";
import { CustomGoalConfig, GoalType, CardDisplay } from "@/types/metrics/aaa";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
          <Box
            asChild
            h={8}
            borderColor="bpim-border"
            bg="bpim-bg/20"
            fontSize="xs"
            color="bpim-text"
            _focus={{ ringColor: "blue-500" }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Version" />
            </SelectTrigger>
          </Box>
          <Box asChild borderColor="bpim-border" bg="bpim-bg">
            <SelectContent>
              {versionsNonDisabledCollection.map((v) => (
                <Box asChild key={v.value} fontSize="xs">
                  <SelectItem value={v.value}>{v.label}</SelectItem>
                </Box>
              ))}
            </SelectContent>
          </Box>
        </Select>
      ),
    },
    {
      id: "level",
      label: t("aaa.filter.level"),
      render: () => (
        <Flex asChild h={8} align="center" gap={4}>
          <RadioGroup
            value={level.toString()}
            onValueChange={(v) => onLevelChange(Number(v))}
          >
            {[11, 12].map((lv) => (
              <Flex key={lv} align="center" gap={1.5}>
                <Box asChild borderColor="bpim-primary" color="bpim-text">
                  <RadioGroupItem value={lv.toString()} id={`level-${lv}`} />
                </Box>
                <Box
                  asChild
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                  cursor="pointer"
                >
                  <Label htmlFor={`level-${lv}`}>☆{lv}</Label>
                </Box>
              </Flex>
            ))}
          </RadioGroup>
        </Flex>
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
            <Flex asChild h={8} align="center" gap={4}>
              <RadioGroup
                value={goal}
                onValueChange={(v) => {
                  if (v === "custom" && !customGoal) {
                    setModalOpen(true);
                  }
                  onGoalChange(v as GoalType);
                }}
              >
                {[
                  { id: "aaa", label: "AAA" },
                  { id: "maxMinus", label: "MAX-" },
                  { id: "custom", label: t("aaa.filter.goal.custom") },
                ].map((g) => (
                  <Flex key={g.id} align="center" gap={1.5}>
                    <Box asChild borderColor="bpim-primary" color="bpim-text">
                      <RadioGroupItem value={g.id} id={`goal-${g.id}`} />
                    </Box>
                    <Box
                      asChild
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-text"
                      cursor="pointer"
                    >
                      <Label htmlFor={`goal-${g.id}`}>
                        {g.label}
                        {g.id === "custom" && customLabel && (
                          <Text ml={1} fontFamily="mono" color="bpim-muted">
                            ({customLabel})
                          </Text>
                        )}
                      </Label>
                    </Box>
                  </Flex>
                ))}
              </RadioGroup>
            </Flex>
            {goal === "custom" && (
              <Flex
                as="button"
                type="button"
                onClick={() => setModalOpen(true)}
                ml={2}
                shrink={0}
                align="center"
                gap={1}
                rounded
                px={1.5}
                py={0.5}
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-muted"
                border
                borderColor="bpim-border"
                transition="colors"
                whitespace="nowrap"
                _hover={{ borderColor: "bpim-primary", color: "bpim-text" }}
              >
                <Box as={Pencil} h={2.5} w={2.5} />
                {t("common.edit")}
              </Flex>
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
        <Flex asChild h={8} align="center" gap={4}>
          <RadioGroup
            value={groupingMode}
            onValueChange={(v) => onGroupingModeChange(v as GroupingMode)}
          >
            {[
              { id: "target", label: t("aaa.filter.grouping.target") },
              { id: "self", label: t("aaa.filter.grouping.myScore") },
            ].map((m) => (
              <Flex key={m.id} align="center" gap={1.5}>
                <Box asChild borderColor="bpim-primary" color="bpim-text">
                  <RadioGroupItem value={m.id} id={`mode-${m.id}`} />
                </Box>
                <Box
                  asChild
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                  cursor="pointer"
                >
                  <Label htmlFor={`mode-${m.id}`}>{m.label}</Label>
                </Box>
              </Flex>
            ))}
          </RadioGroup>
        </Flex>
      ),
    },
    {
      id: "achievement",
      label: t("aaa.filter.achievement"),
      render: () => (
        <Flex h={8} align="center" gap={4}>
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
            <Flex key={item.id} align="center" gap={1.5}>
              <Box
                asChild
                borderColor="bpim-primary"
                _checked={{ bg: "bpim-primary", borderColor: "bpim-primary" }}
              >
                <Checkbox
                  id={`filter-${item.id}`}
                  checked={item.checked}
                  onCheckedChange={(v) => item.onChange(v === true)}
                />
              </Box>
              <Box
                asChild
                fontSize="xs"
                fontWeight="bold"
                color="bpim-text"
                cursor="pointer"
                fontFamily="mono"
              >
                <Label htmlFor={`filter-${item.id}`}>{item.label}</Label>
              </Box>
            </Flex>
          ))}
        </Flex>
      ),
    },
    {
      id: "distToGoal",
      label: t("aaa.filter.distToGoal"),
      render: () => (
        <Flex h={8} align="center" gap={1.5}>
          <Box position="relative">
            <Box
              asChild
              h={8}
              w={24}
              borderColor="bpim-border"
              bg="bpim-bg/20"
              pr={6}
              fontSize="xs"
              color="bpim-text"
              _placeholder={{ color: "bpim-muted" }}
              _focusVisible={{ ringColor: "blue-500" }}
            >
              <Input
                type="number"
                min={0}
                placeholder=""
                value={draftDiff}
                onChange={(e) => setDraftDiff(e.target.value)}
              />
            </Box>
            {isPending && (
              <Box
                as={Loader}
                position="absolute"
                right={1.5}
                top="1/2"
                h={3}
                w={3}
                translateY="-1/2"
                animate="spin"
                color="bpim-muted"
              />
            )}
          </Box>
          <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
            {t("aaa.filter.distToGoal.unit")}
          </Text>
        </Flex>
      ),
    },
    {
      id: "cardDisplay",
      label: t("aaa.filter.cardDisplay"),
      render: () => (
        <Flex asChild h={8} align="center" gap={4}>
          <RadioGroup
            value={cardDisplay}
            onValueChange={(v) => onCardDisplayChange(v as CardDisplay)}
          >
            {[
              { id: "bpi", label: "BPI" },
              { id: "exScore", label: t("sort.exScore") },
            ].map((m) => (
              <Flex key={m.id} align="center" gap={1.5}>
                <Box asChild borderColor="bpim-primary" color="bpim-text">
                  <RadioGroupItem value={m.id} id={`card-${m.id}`} />
                </Box>
                <Box
                  asChild
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                  cursor="pointer"
                >
                  <Label htmlFor={`card-${m.id}`}>{m.label}</Label>
                </Box>
              </Flex>
            ))}
          </RadioGroup>
        </Flex>
      ),
    },
    {
      id: "radar",
      label: t("filter.radarCategory"),
      render: () => (
        <Flex wrap="wrap" gapX={4} gapY={2}>
          {ALL_RADAR_CATEGORIES.map((cat) => {
            const toggle = () => {
              const next = radarCategories.includes(cat)
                ? radarCategories.filter((c) => c !== cat)
                : [...radarCategories, cat];
              onRadarCategoriesChange(next);
            };
            return (
              <Flex key={cat} align="center" gap={1.5}>
                <Box
                  asChild
                  borderColor="bpim-primary"
                  _checked={{ bg: "bpim-primary", borderColor: "bpim-primary" }}
                >
                  <Checkbox
                    id={`aaa-radar-${cat}`}
                    checked={radarCategories.includes(cat)}
                    onCheckedChange={toggle}
                  />
                </Box>
                <Box asChild fontSize="xs" fontWeight="bold" cursor="pointer">
                  <Label
                    htmlFor={`aaa-radar-${cat}`}
                    style={{ color: RADAR_COLORS[cat] }}
                  >
                    {cat}
                  </Label>
                </Box>
              </Flex>
            );
          })}
        </Flex>
      ),
    },
  ];

  const renderSection = (id: string) => {
    const section = sections.find((s) => s.id === id)!;
    return (
      <Flex key={id} direction="col" gap={2} className={section.className}>
        <Text px={1} fontSize="2xs" fontWeight="black" color="bpim-muted">
          {section.label}
        </Text>
        <Flex align="center">{section.render()}</Flex>
      </Flex>
    );
  };

  const row = "flex flex-wrap items-start gap-x-8 gap-y-3";

  return (
    <Box asChild p={4}>
      <DashCard>
        <Box display={{ base: "flex", md: "hidden" }} direction="col" gap={4}>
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
        </Box>
        <Box
          display={{ base: "hidden", md: "flex" }}
          wrap={{ md: "wrap" }}
          align={{ md: "start" }}
          gapX={{ md: 10 }}
          gapY={{ md: 6 }}
        >
          {sections.map((section) => (
            <Flex
              key={section.label}
              direction="col"
              gap={2}
              className={section.className}
            >
              <Text px={1} fontSize="2xs" fontWeight="black" color="bpim-muted">
                {section.label}
              </Text>
              <Flex align="center">{section.render()}</Flex>
            </Flex>
          ))}
        </Box>
      </DashCard>
    </Box>
  );
};

export default AAATableFilter;
