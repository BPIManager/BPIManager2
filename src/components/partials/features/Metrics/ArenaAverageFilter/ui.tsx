"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { X, Plus } from "lucide-react";
import type { DisplayMetric } from "@/components/partials/common/Charts/ArenaAverage/ui";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import {
  FilterCheckboxGroup,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";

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
  displayMetric: DisplayMetric;
  onDisplayMetricChange: (metric: DisplayMetric) => void;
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

  const addFilter = () =>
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

  return (
    <Flex direction="col" gap={2}>
      <Grid cols={{ base: 6, md: 3 }} gap={2}>
        <Box colSpan={{ base: 6, md: 1 }}>
          <FilterSelect
            label={t("filter.label.version")}
            value={version}
            onValueChange={onVersionChange}
            options={versionsNonDisabledCollection}
          />
        </Box>
        <Box colSpan={{ base: 2, md: 1 }}>
          <FilterSelect
            label={t("filter.label.level")}
            value={level}
            onValueChange={onLevelChange}
            options={["12", "11"].map((lv) => ({ value: lv, label: `☆${lv}` }))}
          />
        </Box>
        <Box colSpan={{ base: 4, md: 1 }}>
          <FilterSelect
            label={t("arenaAvg.filter.display")}
            value={displayMetric}
            onValueChange={(v) => onDisplayMetricChange(v as DisplayMetric)}
            options={[
              { value: "exScore", label: t("arenaAvg.metric.exScore") },
              { value: "rate", label: t("arenaAvg.metric.scoreRate") },
              { value: "bpi", label: "BPI" },
            ]}
          />
        </Box>
      </Grid>
      <SearchField
        value={nameSearch}
        onChange={onNameSearchChange}
        label={t("arenaAvg.filter.songName")}
      />
      <Flex align="center" justify="between" gap={3} minH={8}>
        <FilterCheckboxGroup
          inline
          label={t("filter.label.difficulty")}
          items={[...IIDX_DIFFICULTIES] as string[]}
          selected={[...selectedDifficulties]}
          onToggle={toggleDifficulty}
          getLabel={(d) => d[0]}
        />
        <TextLink
          variant="quiet"
          as="button"
          onClick={addFilter}
          align="center"
          gap={1}
          textStyle="bodyStrong"
          tone="primary"
        >
          <Box as={Plus} h={3} w={3} />
          {t("arenaAvg.filter.label")}
        </TextLink>
      </Flex>
      {detailFilters.map((filter) => (
        <DetailFilterRow
          key={filter.id}
          filter={filter}
          onChange={(updates) =>
            onDetailFiltersChange(
              detailFilters.map((f) =>
                f.id === filter.id ? { ...f, ...updates } : f,
              ),
            )
          }
          onRemove={() =>
            onDetailFiltersChange(
              detailFilters.filter((f) => f.id !== filter.id),
            )
          }
        />
      ))}
    </Flex>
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
        <Box asChild h={8} w={18} textStyle="body" tone="default">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <SelectContent>
          {A_RANKS.map((r) => (
            <Box asChild key={r} textStyle="body">
              <SelectItem value={r}>{r}</SelectItem>
            </Box>
          ))}
        </SelectContent>
      </Select>

      <Text textStyle="body" tone="muted">
        {t("arenaAvg.filter.rankOf")}
      </Text>

      <Select
        value={filter.metric}
        onValueChange={(v) =>
          onChange({ metric: v as DetailFilterMetric, value: "" })
        }
      >
        <Box asChild h={8} w={28} textStyle="body" tone="default">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <SelectContent>
          {METRICS.map((m) => (
            <Box asChild key={m.value} textStyle="body">
              <SelectItem value={m.value}>{m.label}</SelectItem>
            </Box>
          ))}
        </SelectContent>
      </Select>

      <Text textStyle="body" tone="muted">
        {t("filter.scoreConditionParticle")}
      </Text>

      {filter.metric === "djrank" ? (
        <Select
          value={filter.value}
          onValueChange={(v) => onChange({ value: v })}
        >
          <Box asChild h={8} w={20} textStyle="body" tone="default">
            <SelectTrigger>
              <SelectValue placeholder={t("arenaAvg.filter.rankPlaceholder")} />
            </SelectTrigger>
          </Box>
          <SelectContent>
            {DJRANK_OPTIONS.map((r) => (
              <Box asChild key={r} textStyle="body">
                <SelectItem value={r}>{r}</SelectItem>
              </Box>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Box asChild h={8} w={24} textStyle="body" tone="default">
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
        <Box asChild h={8} w={16} textStyle="body" tone="default">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <SelectContent>
          <Box asChild textStyle="body">
            <SelectItem value=">=">{t("filter.orMore")}</SelectItem>
          </Box>
          <Box asChild textStyle="body">
            <SelectItem value="<=">{t("filter.orLess")}</SelectItem>
          </Box>
        </SelectContent>
      </Select>

      <TextLink variant="quiet" as="button" onClick={onRemove} tone="muted">
        <Box as={X} h={4} w={4} />
      </TextLink>
    </Flex>
  );
};

export default ArenaAverageFilter;
