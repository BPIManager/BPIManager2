import { ELEMENT_LABELS } from "@bpim/chart-detect";
import type { SongElements } from "@/types/songs/songElements";
import { sharePercent, topElements } from "@/utils/songs/chartElements";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 譜面の目立つ要素と、強い小節の割合 */
function ElementChips({ elements }: { elements: SongElements }) {
  const top = topElements(elements);
  if (top.length === 0) return null;
  return (
    <Flex wrap="wrap" gap={1.5}>
      {top.map(({ element, share }) => (
        <Text
          key={element}
          rounded
          bg="bpim-overlay"
          px={1.5}
          py={0.5}
          fontSize="xs"
          color="bpim-muted"
        >
          {ELEMENT_LABELS[element]} {sharePercent(share)}%
        </Text>
      ))}
    </Flex>
  );
}

export default ElementChips;
