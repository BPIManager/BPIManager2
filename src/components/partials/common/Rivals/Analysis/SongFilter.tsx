import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const LEVELS = [11, 12] as const;
const DIFFICULTIES = IIDX_DIFFICULTIES;
export type DifficultyName = (typeof DIFFICULTIES)[number];

const SongFilter = ({
  selectedLevels,
  selectedDifficulties,
  onLevelToggle,
  onDifficultyToggle,
}: {
  selectedLevels: Set<number>;
  selectedDifficulties: Set<DifficultyName>;
  onLevelToggle: (level: number) => void;
  onDifficultyToggle: (diff: DifficultyName) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Box asChild p={4}>
      <DashCard>
        <Flex wrap="wrap" align="center" gapX={6} gapY={3}>
          <Flex wrap="wrap" align="center" gapX={4} gapY={2}>
            <Text
              shrink={0}
              fontSize="2xs"
              fontWeight="black"
              color="bpim-muted"
            >
              {t("rivals.analysis.level")}
            </Text>
            {LEVELS.map((level) => {
              const active = selectedLevels.has(level);
              return (
                <Flex key={level} align="center" gap={1.5}>
                  <Box
                    asChild
                    h={4}
                    w={4}
                    borderColor="bpim-border"
                    _checked={{
                      bg: "bpim-primary",
                      borderColor: "bpim-primary",
                    }}
                  >
                    <Checkbox
                      id={`filter-level-${level}`}
                      checked={active}
                      onCheckedChange={() => onLevelToggle(level)}
                    />
                  </Box>
                  <Box
                    asChild
                    cursor="pointer"
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    <Label htmlFor={`filter-level-${level}`}>☆{level}</Label>
                  </Box>
                </Flex>
              );
            })}
          </Flex>
          <Box h={4} w="px" bg="bpim-border" />
          <Flex wrap="wrap" align="center" gapX={4} gapY={2}>
            <Text
              shrink={0}
              fontSize="2xs"
              fontWeight="black"
              color="bpim-muted"
            >
              {t("rivals.analysis.difficulty")}
            </Text>
            {DIFFICULTIES.map((diff) => {
              const active = selectedDifficulties.has(diff);
              return (
                <Flex key={diff} align="center" gap={1.5}>
                  <Box
                    asChild
                    h={4}
                    w={4}
                    borderColor="bpim-border"
                    _checked={{
                      bg: "bpim-primary",
                      borderColor: "bpim-primary",
                    }}
                  >
                    <Checkbox
                      id={`filter-diff-${diff}`}
                      checked={active}
                      onCheckedChange={() => onDifficultyToggle(diff)}
                    />
                  </Box>
                  <Box
                    asChild
                    cursor="pointer"
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    <Label htmlFor={`filter-diff-${diff}`}>{diff}</Label>
                  </Box>
                </Flex>
              );
            })}
          </Flex>
        </Flex>
      </DashCard>
    </Box>
  );
};

export default SongFilter;
