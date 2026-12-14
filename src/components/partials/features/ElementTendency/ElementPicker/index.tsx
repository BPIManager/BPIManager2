import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { ElementTendency } from "@/types/stats/elementTendency";
import { sortTendencies, tendencyHref } from "@/utils/stats/elementTendency";
import { VerdictBadge } from "../parts";
import Text from "@/components/ui/complex/typography/text";
import { Grid, Stack } from "@/components/ui/complex/layout/layout";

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
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-4 border-bpim-border bg-bpim-bg sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-bpim-text">傾向を選ぶ</DialogTitle>
          <DialogDescription className="sr-only">
            表示する譜面の傾向を選びます
          </DialogDescription>
        </DialogHeader>
        <Grid asChild columns={2} gap="md" smColumns={3}>
          <ul className="overflow-y-auto">
            {sortTendencies(elements).map((e) => (
              <li key={e.element}>
                <Link
                  href={tendencyHref(userId, version, e.element)}
                  onClick={onClose}
                  aria-current={e.element === element ? "page" : undefined}
                  className={cn(
                    "element-preview-host flex items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface p-2 transition-colors hover:bg-bpim-overlay focus-visible:outline-2 focus-visible:outline-bpim-primary",
                    e.element === element &&
                      "border-bpim-primary shadow-[0_0_0_3px] shadow-bpim-primary/20",
                  )}
                >
                  <ElementPreview element={e.element} className="h-12" />
                  <Stack asChild gap="xs" minWidth="0" grow align="start">
                    <span>
                      <Text variant="strong" leading="tight">
                        {ELEMENT_LABELS[e.element]}
                      </Text>
                      <VerdictBadge verdict={e.verdict} />
                    </span>
                  </Stack>
                </Link>
              </li>
            ))}
          </ul>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}

export default ElementPicker;
