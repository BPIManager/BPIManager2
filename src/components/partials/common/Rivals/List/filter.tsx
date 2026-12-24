import {
  FilterCheckboxGroup,
  FilterDivider,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";
import {
  IIDX_LEVELS,
  IIDX_DIFFICULTIES,
} from "@/constants/iidx/bpiDifficulties";
import {
  type RivalSortOrder,
  RIVAL_SORT_LABELS,
} from "@/hooks/social/useRivalListFilter";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { FollowListSummary } from "@/types/users/followList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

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
    <Flex direction="col" gap={2}>
      <Flex gap={2}>
        <Box flex={1} minW={0}>
          <FilterSelect
            value={sortOrder}
            onValueChange={(v) => onChangeSortOrder(v as RivalSortOrder)}
            options={(Object.keys(RIVAL_SORT_LABELS) as RivalSortOrder[]).map(
              (key) => ({ value: key, label: t(RIVAL_SORT_LABELS[key]) }),
            )}
          />
        </Box>
        {lists && lists.length > 0 && onChangeListId && (
          <Box flex={1} minW={0}>
            <FilterSelect
              value={listId != null ? String(listId) : "all"}
              onValueChange={(v) =>
                onChangeListId(v === "all" ? null : Number(v))
              }
              options={[
                {
                  value: "all",
                  label: `${t("filter.label.list")}: ${t("rivals.list.filterAll")}`,
                },
                ...lists.map((l) => ({ value: String(l.id), label: l.name })),
              ]}
            />
          </Box>
        )}
      </Flex>
      <Flex align="center" gap={4} minH={8}>
        <FilterCheckboxGroup
          inline
          label={t("filter.label.level")}
          items={[...IIDX_LEVELS] as string[]}
          selected={levels}
          onToggle={onToggleLevel}
          getLabel={(l) => `☆${l}`}
        />
        <FilterDivider />
        <FilterCheckboxGroup
          inline
          label={t("filter.label.difficulty")}
          items={[...IIDX_DIFFICULTIES] as string[]}
          selected={difficulties}
          onToggle={onToggleDifficulty}
          getLabel={(d) => d[0]}
        />
      </Flex>
    </Flex>
  );
};

export default RivalFilter;
