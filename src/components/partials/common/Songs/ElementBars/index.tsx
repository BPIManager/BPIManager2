import type { ReactNode } from "react";
import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { cn } from "@/lib/utils";
import type { SongElement } from "@/types/songs/songElements";
import { sharePercent } from "@/utils/songs/chartElements";
import Text from "@/components/ui/complex/typography/text";
import { Button } from "@/components/ui/button";

interface ElementBarsProps {
  elements: SongElement[];
  /** songs の songId（譜面タブへのリンク用） */
  songId: number;
  /** 要素を押したとき。渡さなければ楽曲ページの譜面タブへ移る */
  onOpen?: (element: SongElement) => void;
}

const ROW = "grid-cols-[4.5rem_1fr_2.5rem]";

/** 要素ごとの、強い小節の割合。大きい順 */
function ElementBars({ elements, songId, onOpen }: ElementBarsProps) {
  const present = elements.filter((e) => sharePercent(e.share) > 0);
  if (present.length === 0)
    return (
      <Text as="p" variant="supporting">
        目立つ傾向はありません
      </Text>
    );

  const wrap = (e: SongElement, children: ReactNode) =>
    onOpen ? (
      <Button
        variant="unstyled"
        type="button"
        onClick={() => onOpen(e)}
        className={ROW}
        display={"grid"}
        fullWidth={true}
        align={"center"}
        gap={"md"}
        radius={"md"}
        paddingY={"xs"}
        textAlign={"left"}
        textSize={"xs"}
        transition={"colors"}
        hoverBackground={"overlay"}
        focusOutline={"primary"}
      >
        {children}
      </Button>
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
    <ul className="flex flex-col">
      {present.map((e) => (
        <li key={e.element}>
          {wrap(
            e,
            <>
              <Text
                as="span"
                variant="inherit"
                weight={e.isMain ? "bold" : undefined}
                color={e.isMain ? "text" : "muted"}
              >
                {ELEMENT_LABELS[e.element]}
              </Text>
              <Text
                variant="inherit"
                as="span"
                className="h-2 overflow-hidden rounded-full bg-bpim-overlay"
              >
                <Text
                  variant="inherit"
                  as="span"
                  className={cn(
                    "block h-full rounded-full",
                    e.isMain ? "bg-bpim-primary" : "bg-bpim-primary/40",
                  )}
                  style={{ width: `${sharePercent(e.share)}%` }}
                />
              </Text>
              <Text variant="inherit" color="text" align="right" family="mono">
                {sharePercent(e.share)}%
              </Text>
            </>,
          )}
        </li>
      ))}
    </ul>
  );
}

export default ElementBars;
