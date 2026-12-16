import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import type { SongElement } from "@/types/songs/songElements";
import { sharePercent } from "@/utils/songs/chartElements";
import Flex from "@/components/ui/complex/layout/box/flex";
import ShareBarRow from "@/components/ui/complex/data/share-bar-row/share-bar-row";
import Text from "@/components/ui/complex/layout/box/text";

interface ElementBarsProps {
  elements: SongElement[];
  /** songs の songId（譜面タブへのリンク用） */
  songId: number;
  /** 要素を押したとき。渡さなければ楽曲ページの譜面タブへ移る */
  onOpen?: (element: SongElement) => void;
}

/** 要素ごとの、強い小節の割合。大きい順 */
function ElementBars({ elements, songId, onOpen }: ElementBarsProps) {
  const present = elements.filter((e) => sharePercent(e.share) > 0);
  if (present.length === 0)
    return (
      <Text as="p" textStyle="body" tone="muted">
        目立つ傾向はありません
      </Text>
    );

  return (
    <Flex as="ul" direction="col">
      {present.map((e) => (
        <li key={e.element}>
          {onOpen ? (
            <ShareBarRow
              type="button"
              onClick={() => onOpen(e)}
              label={ELEMENT_LABELS[e.element]}
              percent={sharePercent(e.share)}
              emphasis={e.isMain}
            />
          ) : (
            <ShareBarRow
              as={Link}
              href={{
                pathname: `/songs/${songId}/chart`,
                query: {
                  element: e.element,
                  ...(e.sections[0] && { measure: e.sections[0].from }),
                },
              }}
              scroll={false}
              label={ELEMENT_LABELS[e.element]}
              percent={sharePercent(e.share)}
              emphasis={e.isMain}
            />
          )}
        </li>
      ))}
    </Flex>
  );
}

export default ElementBars;
