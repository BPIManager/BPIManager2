import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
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
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex
      asChild
      direction={{ base: "col", lg: "row" }}
      gap={{ base: 6, lg: 10 }}
      p={4}
      align={{ lg: "start" }}
    >
      <DashCard>
        {lists && lists.length > 0 && onChangeListId && (
          <Flex direction="col" gap={2.5}>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              List
            </Text>
            <Select
              value={listId != null ? String(listId) : "all"}
              onValueChange={(v) =>
                onChangeListId(v === "all" ? null : Number(v))
              }
            >
              <Box
                asChild
                h={8}
                minW={32}
                borderColor="bpim-border"
                bg="bpim-bg/20"
                fontSize="xs"
                color="bpim-text"
              >
                <SelectTrigger size="sm">
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box asChild borderColor="bpim-border" bg="bpim-bg">
                <SelectContent>
                  <Box asChild fontSize="xs">
                    <SelectItem value="all">
                      {t("rivals.list.filterAll")}
                    </SelectItem>
                  </Box>
                  {lists.map((list) => (
                    <Box asChild key={list.id} fontSize="xs">
                      <SelectItem value={String(list.id)}>
                        {list.name}
                      </SelectItem>
                    </Box>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </Flex>
        )}
        <Flex direction="col" gap={2.5}>
          <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Level
          </Text>
          <Flex wrap="wrap" gap={4}>
            {IIDX_LEVELS.map((l) => (
              <Flex key={l} align="center" gap={2}>
                <Box
                  asChild
                  h={4}
                  w={4}
                  borderColor="bpim-border"
                  _checked={{ bg: "bpim-primary" }}
                >
                  <Checkbox
                    id={`lv-${l}`}
                    checked={levels.includes(l)}
                    onCheckedChange={() => onToggleLevel(l)}
                  />
                </Box>
                <Box
                  asChild
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                  cursor="pointer"
                >
                  <Label htmlFor={`lv-${l}`}>☆{l}</Label>
                </Box>
              </Flex>
            ))}
          </Flex>
        </Flex>

        <Flex direction="col" gap={2.5}>
          <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Difficulty
          </Text>
          <Flex wrap="wrap" gap={4}>
            {IIDX_DIFFICULTIES.map((d) => (
              <Flex key={d} align="center" gap={2}>
                <Box
                  asChild
                  h={4}
                  w={4}
                  borderColor="bpim-border"
                  _checked={{ bg: "bpim-primary" }}
                >
                  <Checkbox
                    id={`diff-${d}`}
                    checked={difficulties.includes(d)}
                    onCheckedChange={() => onToggleDifficulty(d)}
                  />
                </Box>
                <Box
                  asChild
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                  cursor="pointer"
                >
                  <Label htmlFor={`diff-${d}`}>{d}</Label>
                </Box>
              </Flex>
            ))}
          </Flex>
        </Flex>

        <Flex direction="col" gap={2.5}>
          <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Sort
          </Text>
          <Flex wrap="wrap" gap={4}>
            {(Object.keys(RIVAL_SORT_LABELS) as RivalSortOrder[]).map((key) => (
              <Flex key={key} align="center" gap={2}>
                <Box asChild accent="bpim-primary">
                  <input
                    type="radio"
                    id={`sort-${key}`}
                    name="rivalSort"
                    checked={sortOrder === key}
                    onChange={() => onChangeSortOrder(key)}
                  />
                </Box>
                <Box
                  asChild
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                  cursor="pointer"
                >
                  <Label htmlFor={`sort-${key}`}>
                    {t(RIVAL_SORT_LABELS[key])}
                  </Label>
                </Box>
              </Flex>
            ))}
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
};

export default RivalFilter;
