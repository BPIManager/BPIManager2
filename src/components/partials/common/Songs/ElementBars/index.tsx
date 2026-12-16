import type { ReactNode } from "react";
import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import type { SongElement } from "@/types/songs/songElements";
import { sharePercent } from "@/utils/songs/chartElements";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

interface ElementBarsProps {
  elements: SongElement[];
  /** songs の songId（譜面タブへのリンク用） */
  songId: number;
  /** 要素を押したとき。渡さなければ楽曲ページの譜面タブへ移る */
  onOpen?: (element: SongElement) => void;
}

const ROW =
  "grid w-full grid-cols-[4.5rem_1fr_2.5rem] items-center gap-2 rounded-md py-1 text-left text-xs transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";

/** 要素ごとの、強い小節の割合。大きい順 */
function ElementBars({ elements, songId, onOpen }: ElementBarsProps) {
  const present = elements.filter((e) => sharePercent(e.share) > 0);
  if (present.length === 0)
    return (
      <Text as="p" textStyle="body" tone="muted">
        目立つ傾向はありません
      </Text>
    );

  const wrap = (e: SongElement, children: ReactNode) =>
    onOpen ? (
      <button type="button" onClick={() => onOpen(e)} className={ROW}>
        {children}
      </button>
    ) : (
      <Link
        href={{
          pathname: `/songs/${songId}/chart`,
          query: {
            element: e.element,
            ...(e.sections[0] && { measure: e.sections[0].from }),
          },
        }}
        scroll={false}
        className={ROW}
      >
        {children}
      </Link>
    );

  return (
    <Flex as="ul" direction="col">
      {present.map((e) => (
        <li key={e.element}>
          {wrap(
            e,
            <>
              <Text
                textStyle={e.isMain ? "strong" : undefined}
                tone={e.isMain ? "default" : "muted"}
              >
                {ELEMENT_LABELS[e.element]}
              </Text>
              <Swatch as="span" paint="track" h={2} overflow="hidden">
                <Text
                  display="block"
                  h="full"
                  rounded="full"
                  bg={e.isMain ? "bpim-primary" : "bpim-primary/40"}
                  style={{ width: `${sharePercent(e.share)}%` }}
                />
              </Swatch>
              <Text textAlign="right" numeric tone="default">
                {sharePercent(e.share)}%
              </Text>
            </>,
          )}
        </li>
      ))}
    </Flex>
  );
}

export default ElementBars;
