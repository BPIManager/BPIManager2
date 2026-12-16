import { ELEMENT_LABELS } from "@bpim/chart-detect";
import type { SongElements } from "@/types/songs/songElements";
import { sharePercent, topElements } from "@/utils/songs/chartElements";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";

/** 譜面の目立つ要素と、強い小節の割合 */
function ElementChips({ elements }: { elements: SongElements }) {
  const top = topElements(elements);
  if (top.length === 0) return null;
  return (
    <Flex wrap="wrap" gap={1.5}>
      {top.map(({ element, share }) => (
        <Surface
          as="span"
          variant="tint"
          padding="xs"
          key={element}
          textStyle="body"
          tone="muted"
        >
          {ELEMENT_LABELS[element]} {sharePercent(share)}%
        </Surface>
      ))}
    </Flex>
  );
}

export default ElementChips;
