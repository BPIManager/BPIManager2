import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import type { ElementTendency } from "@/types/stats/elementTendency";
import { sortTendencies, tendencyHref } from "@/utils/stats/elementTendency";
import { VerdictBadge } from "../parts";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

interface ElementPickerProps {
  userId: string;
  version: string;
  element: ElementId;
  elements: ElementTendency[];
  onClose: () => void;
}

/** ほかの傾向へ移る。並びは一覧と同じ、得意な順 */
function ElementPicker({
  userId,
  version,
  element,
  elements,
  onClose,
}: ElementPickerProps) {
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title="傾向を選ぶ"
      description="表示する譜面の傾向を選びます"
      size="xl"
    >
      <Grid as="ul" cols={{ base: 2, sm: 3 }} gap={2}>
        {sortTendencies(elements).map((e) => (
          <li key={e.element}>
            <Flex
              asChild
              fx="element-preview-host"
              align="center"
              gap={3}
              rounded="lg"
              border
              borderColor={
                e.element === element ? "bpim-primary" : "bpim-border"
              }
              bg="bpim-surface"
              p={2}
              transition="colors"
              shadow={e.element === element ? "[0_0_0_3px]" : undefined}
              shadowColor={
                e.element === element ? "bpim-primary/20" : undefined
              }
              _hover={{ bg: "bpim-overlay" }}
              _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
            >
              <Link
                href={tendencyHref(userId, version, e.element)}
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
                  <Text
                    fontSize="sm"
                    leading="tight"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    {ELEMENT_LABELS[e.element]}
                  </Text>
                  <VerdictBadge verdict={e.verdict} />
                </Flex>
              </Link>
            </Flex>
          </li>
        ))}
      </Grid>
    </ResponsiveSheet>
  );
}

export default ElementPicker;
