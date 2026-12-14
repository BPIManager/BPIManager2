import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { Inline } from "@/components/ui/complex/layout/layout";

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
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4">
      <Inline gapX="3xl" gapY="lg" wrap align="center">
        <Inline gapX="xl" gapY="md" wrap align="center">
          <Text
            variant="inherit"
            size="10px"
            weight="black"
            color="muted"
            tracking="widest"
            transform="uppercase"
            noShrink
          >
            {t("rivals.analysis.level")}
          </Text>
          {LEVELS.map((level) => {
            const active = selectedLevels.has(level);
            return (
              <Inline key={level} gap="sm" align="center">
                <Checkbox
                  id={`filter-level-${level}`}
                  checked={active}
                  onCheckedChange={() => onLevelToggle(level)}
                  className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary data-[state=checked]:border-bpim-primary"
                />
                <Text
                  as="label"
                  htmlFor={`filter-level-${level}`}
                  cursor="pointer"
                  size="xs"
                  weight="bold"
                  color="text"
                >
                  ☆{level}
                </Text>
              </Inline>
            );
          })}
        </Inline>
        <div className="h-4 w-px bg-bpim-border" />
        <Inline gapX="xl" gapY="md" wrap align="center">
          <Text
            variant="inherit"
            size="10px"
            weight="black"
            color="muted"
            tracking="widest"
            transform="uppercase"
            noShrink
          >
            {t("rivals.analysis.difficulty")}
          </Text>
          {DIFFICULTIES.map((diff) => {
            const active = selectedDifficulties.has(diff);
            return (
              <Inline key={diff} gap="sm" align="center">
                <Checkbox
                  id={`filter-diff-${diff}`}
                  checked={active}
                  onCheckedChange={() => onDifficultyToggle(diff)}
                  className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary data-[state=checked]:border-bpim-primary"
                />
                <Text
                  as="label"
                  htmlFor={`filter-diff-${diff}`}
                  cursor="pointer"
                  size="xs"
                  weight="bold"
                  color="text"
                >
                  {diff}
                </Text>
              </Inline>
            );
          })}
        </Inline>
      </Inline>
    </div>
  );
};

export default SongFilter;
