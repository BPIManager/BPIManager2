"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Plus } from "lucide-react";
import type { DisplayMetric } from "@/components/partials/common/Charts/ArenaAverage/ui";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const DJRANK_OPTIONS = [
  "MAX-",
  "AAA",
  "AA",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
] as const;

export type DetailFilterMetric = "score" | "scoreRate" | "djrank";
export type DetailFilterOperator = ">=" | "<=";

export interface DetailFilter {
  id: string;
  rank: string;
  metric: DetailFilterMetric;
  operator: DetailFilterOperator;
  value: string;
}

interface ArenaAverageFilterProps {
  version: string;
  onVersionChange: (value: string) => void;
  level: string;
  onLevelChange: (value: string) => void;
  selectedDifficulties: Set<string>;
  onDifficultiesChange: (diffs: Set<string>) => void;
  nameSearch: string;
  onNameSearchChange: (search: string) => void;
  detailFilters: DetailFilter[];
  onDetailFiltersChange: (filters: DetailFilter[]) => void;
  displayMetric?: DisplayMetric;
  onDisplayMetricChange?: (metric: DisplayMetric) => void;
}

const ArenaAverageFilter = ({
  version,
  onVersionChange,
  level,
  onLevelChange,
  selectedDifficulties,
  onDifficultiesChange,
  nameSearch,
  onNameSearchChange,
  detailFilters,
  onDetailFiltersChange,
  displayMetric,
  onDisplayMetricChange,
}: ArenaAverageFilterProps) => {
  const { t } = useTranslation();

  const toggleDifficulty = (diff: string) => {
    const next = new Set(selectedDifficulties);
    if (next.has(diff)) {
      if (next.size > 1) next.delete(diff);
    } else {
      next.add(diff);
    }
    onDifficultiesChange(next);
  };

  return (
    <Box asChild p={4}>
      <DashCard>
        <Flex direction="col" gap={4}>
          <Grid cols={{ base: 1, md: 4 }} gap={4}>
            <Flex direction="col" gap={2}>
              <Text fontSize="2xs" fontWeight="black" color="bpim-muted" px={1}>
                Version
              </Text>
              <Select value={version} onValueChange={onVersionChange}>
                <Box
                  asChild
                  h={9}
                  borderColor="bpim-border"
                  bg="bpim-surface-2/60"
                  fontSize="xs"
                  color="bpim-text"
                  _focus={{ ringColor: "blue-500" }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("logs.versionPlaceholder")} />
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
            </Flex>

            <Flex direction="col" gap={2}>
              <Text fontSize="2xs" fontWeight="black" color="bpim-muted" px={1}>
                Level
              </Text>
              <Flex asChild h={9} align="center" gap={8}>
                <RadioGroup value={level} onValueChange={onLevelChange}>
                  {["11", "12"].map((lv) => (
                    <Flex key={lv} align="center" gap={2}>
                      <Box asChild borderColor="bpim-primary" color="bpim-text">
                        <RadioGroupItem value={lv} id={`lv-${lv}`} />
                      </Box>
                      <Box
                        asChild
                        fontSize="sm"
                        fontWeight="bold"
                        color="bpim-text"
                        cursor="pointer"
                      >
                        <Label htmlFor={`lv-${lv}`}>☆{lv}</Label>
                      </Box>
                    </Flex>
                  ))}
                </RadioGroup>
              </Flex>
            </Flex>

            <Flex direction="col" gap={2}>
              <Text fontSize="2xs" fontWeight="black" color="bpim-muted" px={1}>
                Difficulty
              </Text>
              <Flex h={9} align="center" gapX={4} gapY={2} wrap="wrap">
                {IIDX_DIFFICULTIES.map((str) => (
                  <Flex key={str} align="center" gap={2}>
                    <Box
                      asChild
                      h={4}
                      w={4}
                      borderColor="bpim-border"
                      _checked={{ bg: "bpim-primary" }}
                    >
                      <Checkbox
                        id={`diff-${str}`}
                        checked={selectedDifficulties.has(str)}
                        onCheckedChange={() => toggleDifficulty(str)}
                      />
                    </Box>
                    <Box
                      asChild
                      cursor="pointer"
                      fontSize={{ base: "xs", md: "sm" }}
                      fontWeight="medium"
                      leading="none"
                      color="bpim-text"
                    >
                      <Label htmlFor={`diff-${str}`}>{str[0]}</Label>
                    </Box>
                  </Flex>
                ))}
              </Flex>
            </Flex>

            <Flex direction="col" gap={2}>
              <Text fontSize="2xs" fontWeight="black" color="bpim-muted" px={1}>
                {t("arenaAvg.filter.songName")}
              </Text>
              <Box
                asChild
                h={9}
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                fontSize="xs"
                color="bpim-text"
                _placeholder={{ color: "bpim-muted" }}
              >
                <Input
                  value={nameSearch}
                  onChange={(e) => onNameSearchChange(e.target.value)}
                  placeholder={t("arenaAvg.filter.search")}
                />
              </Box>
            </Flex>
          </Grid>

          <DetailFilterSection
            detailFilters={detailFilters}
            onDetailFiltersChange={onDetailFiltersChange}
          />

          {onDisplayMetricChange && displayMetric && (
            <DisplayMetricToggle
              displayMetric={displayMetric}
              onDisplayMetricChange={onDisplayMetricChange}
            />
          )}
        </Flex>
      </DashCard>
    </Box>
  );
};

const DetailFilterSection = ({
  detailFilters,
  onDetailFiltersChange,
}: {
  detailFilters: DetailFilter[];
  onDetailFiltersChange: (filters: DetailFilter[]) => void;
}) => {
  const { t } = useTranslation();

  const addFilter = () => {
    onDetailFiltersChange([
      ...detailFilters,
      {
        id: crypto.randomUUID(),
        rank: "A1",
        metric: "scoreRate",
        operator: ">=",
        value: "",
      },
    ]);
  };

  const removeFilter = (id: string) => {
    onDetailFiltersChange(detailFilters.filter((f) => f.id !== id));
  };

  const updateFilter = (id: string, updates: Partial<DetailFilter>) => {
    onDetailFiltersChange(
      detailFilters.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    );
  };

  return (
    <Flex direction="col" gap={2}>
      <Flex align="center" gap={3} px={1}>
        <Text fontSize="2xs" fontWeight="black" color="bpim-muted">
          {t("arenaAvg.filter.label")}
        </Text>
        <Flex
          as="button"
          onClick={addFilter}
          align="center"
          gap={1}
          fontSize="2xs"
          fontWeight="bold"
          color="bpim-primary"
          transition="colors"
          _hover={{ color: "bpim-primary/70" }}
        >
          <Box as={Plus} h={3} w={3} />
          {t("filter.scoreConditionAdd")}
        </Flex>
      </Flex>

      {detailFilters.length > 0 && (
        <Flex direction="col" gap={2}>
          {detailFilters.map((filter) => (
            <DetailFilterRow
              key={filter.id}
              filter={filter}
              onChange={(updates) => updateFilter(filter.id, updates)}
              onRemove={() => removeFilter(filter.id)}
            />
          ))}
        </Flex>
      )}
    </Flex>
  );
};

const DisplayMetricToggle = ({
  displayMetric,
  onDisplayMetricChange,
}: {
  displayMetric: DisplayMetric;
  onDisplayMetricChange: (metric: DisplayMetric) => void;
}) => {
  const { t } = useTranslation();
  const DISPLAY_METRICS = [
    { value: "exScore", label: t("arenaAvg.metric.exScore") },
    { value: "rate", label: t("arenaAvg.metric.scoreRate") },
    { value: "bpi", label: "BPI" },
  ] as const;

  return (
    <Box borderT borderColor="bpim-border" pt={3}>
      <Flex wrap="wrap" align="center" gapX={6} gapY={2}>
        <Text
          fontSize="2xs"
          fontWeight="black"
          color="bpim-muted"
          px={1}
          shrink={0}
        >
          {t("arenaAvg.filter.display")}
        </Text>
        <Flex asChild wrap="nowrap" align="center" gap={6}>
          <RadioGroup
            value={displayMetric}
            onValueChange={(v) => onDisplayMetricChange(v as DisplayMetric)}
          >
            {DISPLAY_METRICS.map((opt) => (
              <Flex key={opt.value} align="center" gap={1.5} shrink={0}>
                <Box asChild borderColor="bpim-primary">
                  <RadioGroupItem
                    value={opt.value}
                    id={`metric-${opt.value}`}
                  />
                </Box>
                <Box
                  asChild
                  cursor="pointer"
                  fontSize="xs"
                  fontWeight="medium"
                  color="bpim-text"
                  whitespace="nowrap"
                >
                  <Label htmlFor={`metric-${opt.value}`}>{opt.label}</Label>
                </Box>
              </Flex>
            ))}
          </RadioGroup>
        </Flex>
      </Flex>
    </Box>
  );
};

const DetailFilterRow = ({
  filter,
  onChange,
  onRemove,
}: {
  filter: DetailFilter;
  onChange: (updates: Partial<DetailFilter>) => void;
  onRemove: () => void;
}) => {
  const { t } = useTranslation();
  const METRICS = [
    { label: t("arenaAvg.metric.score"), value: "score" },
    { label: t("arenaAvg.metric.scoreRate"), value: "scoreRate" },
    { label: "DJRANK", value: "djrank" },
  ];
  return (
    <Flex wrap="wrap" align="center" gap={2}>
      <Select value={filter.rank} onValueChange={(v) => onChange({ rank: v })}>
        <Box
          asChild
          h={8}
          w={18}
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
          fontSize="xs"
          color="bpim-text"
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <Box asChild borderColor="bpim-border" bg="bpim-bg">
          <SelectContent>
            {A_RANKS.map((r) => (
              <Box asChild key={r} fontSize="xs">
                <SelectItem value={r}>{r}</SelectItem>
              </Box>
            ))}
          </SelectContent>
        </Box>
      </Select>

      <Text fontSize="xs" color="bpim-muted">
        {t("arenaAvg.filter.rankOf")}
      </Text>

      <Select
        value={filter.metric}
        onValueChange={(v) =>
          onChange({ metric: v as DetailFilterMetric, value: "" })
        }
      >
        <Box
          asChild
          h={8}
          w={28}
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
          fontSize="xs"
          color="bpim-text"
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <Box asChild borderColor="bpim-border" bg="bpim-bg">
          <SelectContent>
            {METRICS.map((m) => (
              <Box asChild key={m.value} fontSize="xs">
                <SelectItem value={m.value}>{m.label}</SelectItem>
              </Box>
            ))}
          </SelectContent>
        </Box>
      </Select>

      <Text fontSize="xs" color="bpim-muted">
        {t("filter.scoreConditionParticle")}
      </Text>

      {filter.metric === "djrank" ? (
        <Select
          value={filter.value}
          onValueChange={(v) => onChange({ value: v })}
        >
          <Box
            asChild
            h={8}
            w={20}
            borderColor="bpim-border"
            bg="bpim-surface-2/60"
            fontSize="xs"
            color="bpim-text"
          >
            <SelectTrigger>
              <SelectValue placeholder={t("arenaAvg.filter.rankPlaceholder")} />
            </SelectTrigger>
          </Box>
          <Box asChild borderColor="bpim-border" bg="bpim-bg">
            <SelectContent>
              {DJRANK_OPTIONS.map((r) => (
                <Box asChild key={r} fontSize="xs">
                  <SelectItem value={r}>{r}</SelectItem>
                </Box>
              ))}
            </SelectContent>
          </Box>
        </Select>
      ) : (
        <Box
          asChild
          h={8}
          w={24}
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
          fontSize="xs"
          color="bpim-text"
          _placeholder={{ color: "bpim-muted" }}
        >
          <Input
            value={filter.value}
            onChange={(e) => onChange({ value: e.target.value })}
            placeholder={
              filter.metric === "score"
                ? t("arenaAvg.filter.scorePlaceholder")
                : "0-100"
            }
            type="number"
            min={0}
          />
        </Box>
      )}

      <Select
        value={filter.operator}
        onValueChange={(v) => onChange({ operator: v as DetailFilterOperator })}
      >
        <Box
          asChild
          h={8}
          w={16}
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
          fontSize="xs"
          color="bpim-text"
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <Box asChild borderColor="bpim-border" bg="bpim-bg">
          <SelectContent>
            <Box asChild fontSize="xs">
              <SelectItem value=">=">{t("filter.orMore")}</SelectItem>
            </Box>
            <Box asChild fontSize="xs">
              <SelectItem value="<=">{t("filter.orLess")}</SelectItem>
            </Box>
          </SelectContent>
        </Box>
      </Select>

      <Box
        as="button"
        onClick={onRemove}
        color="bpim-muted"
        transition="colors"
        _hover={{ color: "red-400" }}
      >
        <Box as={X} h={4} w={4} />
      </Box>
    </Flex>
  );
};

export default ArenaAverageFilter;
