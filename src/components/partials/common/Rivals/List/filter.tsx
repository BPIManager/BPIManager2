import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
        <Stack gap="comfortable">
          <Text variant="eyebrow">List</Text>
          <Select
            value={listId != null ? String(listId) : "all"}
            onValueChange={(v) =>
              onChangeListId(v === "all" ? null : Number(v))
            }
          >
            <SelectTrigger
              size="sm"
              className="h-8 min-w-32 border-bpim-border bg-bpim-bg/20 text-xs text-bpim-text"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-bpim-border bg-bpim-bg">
              <SelectItem value="all" className="text-xs">
                {t("rivals.list.filterAll")}
              </SelectItem>
              {lists.map((list) => (
                <SelectItem
                  key={list.id}
                  value={String(list.id)}
                  className="text-xs"
                >
                  {list.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack>
      )}
      <Stack gap="comfortable">
        <Text variant="eyebrow">Level</Text>
        <Inline gap="xl" wrap align="stretch">
          {IIDX_LEVELS.map((l) => (
            <Inline key={l} gap="md" align="center">
              <Checkbox
                id={`lv-${l}`}
                checked={levels.includes(l)}
                onCheckedChange={() => onToggleLevel(l)}
                className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
              />
              <Text
                as="label"
                htmlFor={`lv-${l}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
              >
                ☆{l}
              </Text>
            </Inline>
          ))}
        </Inline>
      </Stack>

      <Stack gap="comfortable">
        <Text variant="eyebrow">Difficulty</Text>
        <Inline gap="xl" wrap align="stretch">
          {IIDX_DIFFICULTIES.map((d) => (
            <Inline key={d} gap="md" align="center">
              <Checkbox
                id={`diff-${d}`}
                checked={difficulties.includes(d)}
                onCheckedChange={() => onToggleDifficulty(d)}
                className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
              />
              <Text
                as="label"
                htmlFor={`diff-${d}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
                transform="uppercase"
              >
                {d}
              </Text>
            </Inline>
          ))}
        </Inline>
      </Stack>

      <Stack gap="comfortable">
        <Text variant="eyebrow">Sort</Text>
        <Inline gap="xl" wrap align="stretch">
          {(Object.keys(RIVAL_SORT_LABELS) as RivalSortOrder[]).map((key) => (
            <Inline key={key} gap="md" align="center">
              <input
                type="radio"
                id={`sort-${key}`}
                name="rivalSort"
                checked={sortOrder === key}
                onChange={() => onChangeSortOrder(key)}
                className="accent-bpim-primary"
              />
              <Text
                as="label"
                htmlFor={`sort-${key}`}
                cursor="pointer"
                size="xs"
                weight="bold"
                color="text"
              >
                {t(RIVAL_SORT_LABELS[key])}
              </Text>
            </Inline>
          ))}
        </Inline>
      </Stack>
    </Stack>
  );
};

export default RivalFilter;
