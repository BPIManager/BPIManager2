import { useCallback, useState } from "react";
import { useRouter } from "next/router";
import { useUser } from "@/contexts/users/UserContext";
import { useInfiniteScroll } from "@/hooks/common/useInfiniteScroll";
import { useTranslation } from "@/hooks/common/useTranslation";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { useRecommendedOptions } from "@/hooks/songs/useRecommendedOptions";
import { useRecommendedOptionsFilter } from "@/hooks/songs/useRecommendedOptionsFilter";
import type { RecommendedOptionSong } from "@/types/songs/recommendedOptions";
import SRandomTable from "@/components/partials/common/Songs/SRandomTable";
import PracticeSongsSkeleton from "@/components/partials/features/Songs/PracticeSongs/skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import SongDialog from "./SongDialog";
import {
  ListEnd,
  ListSummary,
  Message,
  RecommendedOptionRow,
  RecommendedOptionsFilter,
} from "./ui";

/** 楽曲別推奨オプション。選んだオプションをすすめる譜面を、理由と一緒に並べる */
function RecommendedOptions() {
  const { t } = useTranslation();
  const router = useRouter();
  const { fbUser } = useUser();
  const [side] = usePlaySide();
  const filter = useRecommendedOptionsFilter();
  const { option, levels, difficulties } = filter;
  const {
    items,
    total,
    isLoading,
    isLoadingMore,
    isReachingEnd,
    isError,
    setSize,
  } = useRecommendedOptions({ option, side, levels, difficulties });
  // 閉じる動きの間も中身を残すため、開いているかは別に持つ
  const [song, setSong] = useState<RecommendedOptionSong | null>(null);
  const [isSongOpen, setIsSongOpen] = useState(false);
  const [isTableOpen, setIsTableOpen] = useState(false);

  const loadMore = useCallback(() => void setSize((n) => n + 1), [setSize]);
  const endRef = useInfiniteScroll({
    onIntersect: loadMore,
    isLoading: isLoadingMore,
    isReachingEnd,
  });

  const open = (s: RecommendedOptionSong) => {
    // モーダルはログインしている人の記録を出す画面なので、ログインしていなければ楽曲ページへ移る
    if (!fbUser) return void router.push(`/songs/${s.songId}/pattern`);
    setSong(s);
    setIsSongOpen(true);
  };

  return (
    <Flex direction="col" gap={4}>
      <RecommendedOptionsFilter
        option={option}
        levels={levels}
        difficulties={difficulties}
        onOption={filter.setOption}
        onToggleLevel={filter.toggleLevel}
        onToggleDifficulty={filter.toggleDifficulty}
      />
      {levels.length === 0 ? (
        <Message>{t("recommendedOptions.selectLevel")}</Message>
      ) : isError && items.length === 0 ? (
        <Box asChild minH={64}>
          <FetchErrorState error={isError} />
        </Box>
      ) : isLoading ? (
        <PracticeSongsSkeleton />
      ) : (
        <Flex direction="col" gap={2}>
          <ListSummary
            total={total ?? 0}
            onOpenTable={
              option === "S-RANDOM" ? () => setIsTableOpen(true) : undefined
            }
          />
          {items.length === 0 ? (
            <Message>{t("recommendedOptions.empty")}</Message>
          ) : (
            <Flex as="ul" direction="col" gap={2}>
              {items.map((s) => (
                <RecommendedOptionRow
                  key={s.songId}
                  song={s}
                  option={option}
                  onOpen={() => open(s)}
                />
              ))}
            </Flex>
          )}
          {!isReachingEnd && <ListEnd ref={endRef} />}
        </Flex>
      )}
      {song && (
        <SongDialog
          key={song.songId}
          song={song}
          open={isSongOpen}
          onClose={() => setIsSongOpen(false)}
        />
      )}
      <SRandomTable open={isTableOpen} onOpenChange={setIsTableOpen} />
    </Flex>
  );
}

export default RecommendedOptions;
