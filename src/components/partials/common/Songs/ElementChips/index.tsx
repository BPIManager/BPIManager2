import { ELEMENT_LABELS } from "@bpim/chart-detect";
import type { SongElements } from "@/types/songs/songElements";
import { sharePercent, topElements } from "@/utils/songs/chartElements";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

/** 譜面の目立つ要素と、強い小節の割合 */
function ElementChips({ elements }: { elements: SongElements }) {
  const top = topElements(elements);
  if (top.length === 0) return null;
  return (
    <Inline gap="sm" wrap align="stretch">
      {top.map(({ element, share }) => (
        <Text
          key={element}
          paddingX="sm"
          paddingY="micro"
          className="rounded bg-bpim-overlay"
          variant="supporting"
        >
          {ELEMENT_LABELS[element]} {sharePercent(share)}%
        </Text>
      ))}
    </Inline>
  );
}

export default ElementChips;
