"use client";

import Text from "@/components/ui/complex/typography/text";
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
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4 shadow-sm backdrop-blur-md">
      <Stack gap="xl">
        <Grid gap="xl" columns={1} mdColumns={4}>
          <Stack gap="md">
            <Text
              paddingX="xs"
              variant="inherit"
              size="10px"
              weight="black"
              color="muted"
              tracking="widest"
              transform="uppercase"
            >
              Version
            </Text>
            <Select value={version} onValueChange={onVersionChange}>
              <SelectTrigger className="h-9 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text focus:ring-blue-500">
                <SelectValue placeholder={t("logs.versionPlaceholder")} />
              </SelectTrigger>
              <SelectContent className="border-bpim-border bg-bpim-bg">
                {versionsNonDisabledCollection.map((v) => (
                  <SelectItem key={v.value} value={v.value} className="text-xs">
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Stack>

          <Stack gap="md">
            <Text
              paddingX="xs"
              variant="inherit"
              size="10px"
              weight="black"
              color="muted"
              tracking="widest"
              transform="uppercase"
            >
              Level
            </Text>
            <RadioGroup
              value={level}
              onValueChange={onLevelChange}
              className="flex h-9 items-center gap-8"
            >
              {["11", "12"].map((lv) => (
                <Inline key={lv} gap="md" align="center">
                  <RadioGroupItem
                    value={lv}
                    id={`lv-${lv}`}
                    className="border-bpim-primary text-bpim-text"
                  />
                  <Text
                    as="label"
                    htmlFor={`lv-${lv}`}
                    cursor="pointer"
                    size="sm"
                    weight="bold"
                    color="text"
                  >
                    ☆{lv}
                  </Text>
                </Inline>
              ))}
            </RadioGroup>
          </Stack>

          <Stack gap="md">
            <Text
              paddingX="xs"
              variant="inherit"
              size="10px"
              weight="black"
              color="muted"
              tracking="widest"
              transform="uppercase"
            >
              Difficulty
            </Text>
            <Inline height="9" gapX="xl" gapY="md" wrap align="center">
              {IIDX_DIFFICULTIES.map((str) => (
                <Inline key={str} gap="md" align="center">
                  <Checkbox
                    id={`diff-${str}`}
                    checked={selectedDifficulties.has(str)}
                    onCheckedChange={() => toggleDifficulty(str)}
                    className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
                  />
                  <Text
                    as="label"
                    htmlFor={`diff-${str}`}
                    cursor="pointer"
                    mdSize="sm"
                    size="xs"
                    weight="medium"
                    color="text"
                    leading="none"
                  >
                    {str[0]}
                  </Text>
                </Inline>
              ))}
            </Inline>
          </Stack>

          <Stack gap="md">
            <Text
              paddingX="xs"
              variant="inherit"
              size="10px"
              weight="black"
              color="muted"
              tracking="widest"
              transform="uppercase"
            >
              {t("arenaAvg.filter.songName")}
            </Text>
            <Input
              value={nameSearch}
              onChange={(e) => onNameSearchChange(e.target.value)}
              placeholder={t("arenaAvg.filter.search")}
              className="h-9 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text placeholder:text-bpim-muted"
            />
          </Stack>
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
      </Stack>
    </div>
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
    <Stack gap="md">
      <Inline gap="lg" align="center" paddingX="xs">
        <Text
          variant="inherit"
          size="10px"
          weight="black"
          color="muted"
          tracking="widest"
          transform="uppercase"
        >
          {t("arenaAvg.filter.label")}
        </Text>
        <Button
          onClick={addFilter}
          textSize="10px"
          foreground="primary"
          hoverForeground="primary-dim"
          transition="colors"
          display="flex"
          align="center"
          gap="xs"
          weight="bold"
        >
          <Plus className="h-3 w-3" />
          {t("filter.scoreConditionAdd")}
        </Button>
      </Inline>

      {detailFilters.length > 0 && (
        <Stack gap="md">
          {detailFilters.map((filter) => (
            <DetailFilterRow
              key={filter.id}
              filter={filter}
              onChange={(updates) => updateFilter(filter.id, updates)}
              onRemove={() => removeFilter(filter.id)}
            />
          ))}
        </Stack>
      )}
    </Stack>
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
    <div className="border-t border-bpim-border pt-3">
      <Inline gapX="3xl" gapY="md" wrap align="center">
        <Text
          paddingX="xs"
          variant="inherit"
          size="10px"
          weight="black"
          color="muted"
          tracking="widest"
          transform="uppercase"
          noShrink
        >
          {t("arenaAvg.filter.display")}
        </Text>
        <RadioGroup
          value={displayMetric}
          onValueChange={(v) => onDisplayMetricChange(v as DisplayMetric)}
          className="flex flex-nowrap items-center gap-6"
        >
          {DISPLAY_METRICS.map((opt) => (
            <Inline key={opt.value} gap="sm" align="center" noShrink>
              <RadioGroupItem
                value={opt.value}
                id={`metric-${opt.value}`}
                className="border-bpim-primary"
              />
              <Text
                as="label"
                htmlFor={`metric-${opt.value}`}
                cursor="pointer"
                wrap="nowrap"
                size="xs"
                weight="medium"
                color="text"
              >
                {opt.label}
              </Text>
            </Inline>
          ))}
        </RadioGroup>
      </Inline>
    </div>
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
    <Inline gap="md" wrap align="center">
      <Select value={filter.rank} onValueChange={(v) => onChange({ rank: v })}>
        <SelectTrigger className="h-8 w-18 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="border-bpim-border bg-bpim-bg">
          {A_RANKS.map((r) => (
            <SelectItem key={r} value={r} className="text-xs">
              {r}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Text variant="supporting">{t("arenaAvg.filter.rankOf")}</Text>

      <Select
        value={filter.metric}
        onValueChange={(v) =>
          onChange({ metric: v as DetailFilterMetric, value: "" })
        }
      >
        <SelectTrigger className="h-8 w-28 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="border-bpim-border bg-bpim-bg">
          {METRICS.map((m) => (
            <SelectItem key={m.value} value={m.value} className="text-xs">
              {m.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Text variant="supporting">{t("filter.scoreConditionParticle")}</Text>

      {filter.metric === "djrank" ? (
        <Select
          value={filter.value}
          onValueChange={(v) => onChange({ value: v })}
        >
          <SelectTrigger className="h-8 w-20 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text">
            <SelectValue placeholder={t("arenaAvg.filter.rankPlaceholder")} />
          </SelectTrigger>
          <SelectContent className="border-bpim-border bg-bpim-bg">
            {DJRANK_OPTIONS.map((r) => (
              <SelectItem key={r} value={r} className="text-xs">
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          value={filter.value}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder={
            filter.metric === "score"
              ? t("arenaAvg.filter.scorePlaceholder")
              : "0-100"
          }
          className="h-8 w-24 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text placeholder:text-bpim-muted"
          type="number"
          min={0}
        />
      )}

      <Select
        value={filter.operator}
        onValueChange={(v) => onChange({ operator: v as DetailFilterOperator })}
      >
        <SelectTrigger className="h-8 w-16 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="border-bpim-border bg-bpim-bg">
          <SelectItem value=">=" className="text-xs">
            {t("filter.orMore")}
          </SelectItem>
          <SelectItem value="<=" className="text-xs">
            {t("filter.orLess")}
          </SelectItem>
        </SelectContent>
      </Select>

      <Button
        onClick={onRemove}
        foreground="muted"
        hoverForeground="red-400"
        transition="colors"
      >
        <X className="h-4 w-4" />
      </Button>
    </Inline>
  );
};

export default ArenaAverageFilter;
