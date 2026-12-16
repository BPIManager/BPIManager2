import {
  ELEMENT_LABELS,
  type ElementId,
  type ElementSummary,
} from "@bpim/chart-detect";
import { ELEMENT_SLOTS } from "@/constants/theme/elementColors";
import { formatSection, rankElements } from "@/utils/songs/chartElements";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 主な要素 */
export function MainElements({ summary }: { summary: ElementSummary[] }) {
  const main = rankElements(summary).flatMap((e) =>
    summary.filter((s) => s.element === e && s.main),
  );
  return (
    <Flex wrap="wrap" align="center" gapX={4} gapY={1.5}>
      <Text as="h3" fontSize="sm" fontWeight="bold" color="bpim-text">
        主な要素
      </Text>
      {main.length === 0 && (
        <Text as="p" fontSize="xs" color="bpim-muted">
          とくに多い要素はありません
        </Text>
      )}
      {main.map((s) => (
        <Text
          as="p"
          key={s.element}
          fontSize="xs"
          fontWeight="bold"
          color="bpim-text"
        >
          {ELEMENT_LABELS[s.element]}
        </Text>
      ))}
    </Flex>
  );
}

interface SelectedSectionsProps {
  summary: ElementSummary[];
  slots: (ElementId | null)[];
  onMeasure: (m: number) => void;
}

const MAX_SECTIONS = 6;

/** 選んだ要素の強い区間（譜面の枠の凡例を兼ねる）。押すと譜面のその小節へ移る */
export function SelectedSections({
  summary,
  slots,
  onMeasure,
}: SelectedSectionsProps) {
  return (
    <Flex direction="col" gap={2}>
      {slots.map((e, slot) => {
        const s = e && summary.find((x) => x.element === e);
        if (!s) return null;
        return (
          <Flex key={e} wrap="wrap" align="center" gap={1.5}>
            <svg width="26" height="16" aria-hidden>
              <rect
                x="2"
                y="2"
                width="22"
                height="12"
                fill="none"
                strokeWidth="3"
                strokeDasharray={ELEMENT_SLOTS[slot]!.dash}
                className={ELEMENT_SLOTS[slot]!.stroke}
              />
            </svg>
            <Text w={20} fontSize="xs" fontWeight="bold" color="bpim-text">
              {ELEMENT_LABELS[e]}
            </Text>
            {s.sections.length === 0 && (
              <Text fontSize="xs" color="bpim-muted">
                強い区間はありません
              </Text>
            )}
            {s.sections.slice(0, MAX_SECTIONS).map((section) => (
              <Box
                as="button"
                key={section.from}
                type="button"
                onClick={() => onMeasure(section.from)}
                rounded="md"
                bg="bpim-overlay"
                px={2}
                py={1}
                fontFamily="mono"
                fontSize="xs"
                color="bpim-text"
                transition="colors"
                _hover={{ bg: "bpim-primary/20" }}
                _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
              >
                {formatSection(section)}
              </Box>
            ))}
          </Flex>
        );
      })}
    </Flex>
  );
}
