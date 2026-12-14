import type { RefObject } from "react";
import SimilarSongRow from "@/components/partials/common/Songs/SimilarSongRow";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface SimilarSongsViewProps {
  songs: SimilarSongItem[];
  isReachingEnd: boolean;
  /** 一覧の終わりに置く、続きを読み足す目印 */
  endRef: RefObject<HTMLDivElement | null>;
  onOpen?: (song: SimilarSongItem) => void;
}

function SimilarSongsView({
  songs,
  isReachingEnd,
  endRef,
  onOpen,
}: SimilarSongsViewProps) {
  const list = (items: SimilarSongItem[]) => (
    <Stack asChild gap="md">
      <ul>
        {items.map((s) => (
          <li key={s.songId}>
            <SimilarSongRow song={s} onOpen={onOpen && (() => onOpen(s))} />
          </li>
        ))}
      </ul>
    </Stack>
  );
  const confident = songs.filter((s) => s.confident);
  const possible = songs.filter((s) => !s.confident);

  return (
    <Stack gap="lg">
      {confident.length > 0 && list(confident)}
      {possible.length > 0 && (
        <>
          <Inline gap="lg" align="center" paddingY="md">
            <Text
              variant="inherit"
              as="span"
              className="h-0.5 flex-1 bg-bpim-muted/40"
              aria-hidden
            />
            <Text as="h4" variant="muted-strong-small" noShrink>
              ここから下は、似ているかもしれない曲
            </Text>
            <Text
              variant="inherit"
              as="span"
              className="h-0.5 flex-1 bg-bpim-muted/40"
              aria-hidden
            />
          </Inline>
          {list(possible)}
        </>
      )}
      {!isReachingEnd && (
        <Inline
          ref={endRef}
          minHeight="10"
          gap="none"
          align="center"
          justify="center"
        >
          <LoadingSpinner size="md" className="text-bpim-text" />
        </Inline>
      )}
    </Stack>
  );
}

export default SimilarSongsView;
