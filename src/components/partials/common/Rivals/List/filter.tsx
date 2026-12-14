import CheckboxChoices from "@/components/ui/complex/filter/checkbox-choices";
import RadioChoices from "@/components/ui/complex/filter/radio-choices";
import FilterField from "@/components/ui/complex/filter/filter-field";
import SelectControl from "@/components/ui/complex/filter/select-control";
import {
  BPI_LEVEL_OPTIONS,
  IIDX_DIFFICULTIES,
} from "@/constants/iidx/bpiDifficulties";
import {
  type RivalSortOrder,
  RIVAL_SORT_LABELS,
} from "@/hooks/social/useRivalListFilter";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { FollowListSummary } from "@/types/users/followList";
import { Stack } from "@/components/ui/complex/layout/layout";

interface RivalFilterProps {
  levels: string[];
  difficulties: string[];
  sortOrder: RivalSortOrder;
  onToggleLevel: (lv: string) => void;
  onToggleDifficulty: (diff: string) => void;
  onChangeSortOrder: (order: RivalSortOrder) => void;
  lists?: FollowListSummary[];
  listId?: number | null;
  onChangeListId?: (listId: number | null) => void;
}

const RivalFilter = ({
  levels,
  difficulties,
  sortOrder,
  onToggleLevel,
  onToggleDifficulty,
  onChangeSortOrder,
  lists,
  listId,
  onChangeListId,
}: RivalFilterProps) => {
  const { t } = useTranslation();
  return (
    <Stack
      background="background-soft"
      gap="3xl"
      radius="card"
      border="default"
      padding="xl"
      rowAt="lg"
      rowAlign="start"
      lgGap="5xl"
    >
      {lists && lists.length > 0 && onChangeListId && (
        <FilterField label={t("timeline.list.label")}>
          <SelectControl
            label={t("timeline.list.label")}
            value={listId != null ? String(listId) : "all"}
            onValueChange={(v) =>
              onChangeListId(v === "all" ? null : Number(v))
            }
            size="sm"
            tone="background"
            className="h-8 min-w-32 bg-bpim-bg/20 text-xs"
            itemClassName="text-xs"
            options={[
              { value: "all", label: t("rivals.list.filterAll") },
              ...lists.map((list) => ({ value: String(list.id), label: list.name })),
            ]}
          />
        </FilterField>
      )}
      <FilterField label={t("filter.level")}>
        <CheckboxChoices
          options={BPI_LEVEL_OPTIONS}
          selected={levels}
          onToggle={onToggleLevel}
        />
      </FilterField>
      <FilterField label={t("filter.difficulty")}>
        <CheckboxChoices
          options={IIDX_DIFFICULTIES.map((value) => ({ value, label: value.toUpperCase() }))}
          selected={difficulties}
          onToggle={onToggleDifficulty}
        />
      </FilterField>
      <FilterField label={t("filter.sort")}>
        <RadioChoices
          label={t("filter.sort")}
          value={sortOrder}
          onValueChange={onChangeSortOrder}
          options={(Object.keys(RIVAL_SORT_LABELS) as RivalSortOrder[]).map((value) => ({
            value,
            label: t(RIVAL_SORT_LABELS[value]),
          }))}
        />
      </FilterField>
    </Stack>
  );
};

export default RivalFilter;
