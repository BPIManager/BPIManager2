import {
  ELEMENT_LABELS,
  type ElementId,
  type ElementSummary,
} from "@bpim/chart-detect";
import { ELEMENT_SLOTS } from "@/constants/theme/elementColors";
import { formatSection, rankElements } from "@/utils/songs/chartElements";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

/** 主な要素 */
export function MainElements({ summary }: { summary: ElementSummary[] }) {
  const main = rankElements(summary).flatMap((e) =>
    summary.filter((s) => s.element === e && s.main),
  );
  return (
    <Inline gapX="xl" gapY="sm" wrap align="center">
      <Text as="h3" variant="strong">
        主な要素
      </Text>
      {main.length === 0 && (
        <Text as="p" variant="supporting">
          とくに多い要素はありません
        </Text>
      )}
      {main.map((s) => (
        <Text key={s.element} as="p" variant="strong-small">
          {ELEMENT_LABELS[s.element]}
        </Text>
      ))}
    </Inline>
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
    <Stack gap="md">
      {slots.map((e, slot) => {
        const s = e && summary.find((x) => x.element === e);
        if (!s) return null;
        return (
          <Inline key={e} gap="sm" wrap align="center">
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
            <Text width="20" variant="strong-small">
              {ELEMENT_LABELS[e]}
            </Text>
            {s.sections.length === 0 && (
              <Text variant="supporting">強い区間はありません</Text>
            )}
            {s.sections.slice(0, MAX_SECTIONS).map((section) => (
              <Button
                variant="unstyled"
                radius="control"
                key={section.from}
                type="button"
                onClick={() => onMeasure(section.from)}
                textFamily="mono"
                surface="overlay"
                textSize="xs"
                foreground="text"
                transition="colors"
                hoverBackground="primary-muted"
                paddingX="md"
                paddingY="xs"
                focusOutline="primary"
              >
                {formatSection(section)}
              </Button>
            ))}
          </Inline>
        );
      })}
    </Stack>
  );
}
