import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementPreview from "@/components/ui/complex/iidx/element-preview/element-preview";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import type { ElementTendency } from "@/types/stats/elementTendency";
import {
  sortTendencies,
  type TendencyHrefOf,
} from "@/utils/stats/elementTendency";
import { VerdictBadges } from "../parts";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";

interface ElementPickerProps {
  hrefOf: TendencyHrefOf;
  version: string;
  element: ElementId;
  elements: ElementTendency[];
  /** 比べる相手の傾向。渡すと相手の判定も並べる */
  rival?: { elements: ElementTendency[]; name: string };
  onClose: () => void;
}

/** ほかの傾向へ移る。並びは一覧と同じ、得意な順（比べる相手がいれば相手の得意な順） */
function ElementPicker({
  hrefOf,
  version,
  element,
  elements,
  rival,
  onClose,
}: ElementPickerProps) {
  const { t } = useTranslation();
  const mine = new Map(elements.map((e) => [e.element, e]));
  const rivals = new Map(rival?.elements.map((e) => [e.element, e]));
  const order = sortTendencies(rival?.elements ?? elements);
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("tendency.picker.title")}
      description={t("tendency.picker.desc")}
      size="xl"
    >
      <Grid as="ul" cols={{ base: 2, sm: 3 }} gap={2}>
        {order
          .map(({ element: id }) => mine.get(id))
          .filter((e) => !!e)
          .map((e) => (
            <li key={e.element}>
              <Surface
                asChild
                variant="raised"
                padding="sm"
                interactive
                selected={e.element === element}
                display="flex"
                align="center"
                gap={3}
              >
                <Link
                  href={hrefOf(version, e.element)}
                  onClick={onClose}
                  aria-current={e.element === element ? "page" : undefined}
                >
                  <Box asChild h={12}>
                    <ElementPreview element={e.element} />
                  </Box>
                  <Flex
                    as="span"
                    minW={0}
                    flex={1}
                    direction="col"
                    align="start"
                    gap={1}
                  >
                    <Text textStyle="heading" tone="default">
                      {ELEMENT_LABELS[e.element]}
                    </Text>
                    <VerdictBadges
                      verdict={e.verdict}
                      rival={
                        rival && {
                          verdict: rivals.get(e.element)?.verdict ?? null,
                          name: rival.name,
                        }
                      }
                    />
                  </Flex>
                </Link>
              </Surface>
            </li>
          ))}
      </Grid>
    </ResponsiveSheet>
  );
}

export default ElementPicker;
