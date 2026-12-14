import { useRouter } from "next/router";
import Link from "next/link";
import LinkTabs from "@/components/ui/complex/navigation/link-tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  ChevronLeft,
  Music,
  BarChart3,
  Dumbbell,
  Layers,
  AudioWaveform,
} from "lucide-react";
import { useSongDetail } from "@/hooks/songs/useSongDetail";
import { useSongElements } from "@/hooks/songs/useSongElements";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import RankingTab from "./Ranking";
import ChartTab from "./Chart";
import PatternTab from "./Pattern";
import SongMetaCard from "./ui";
import SongDetailSkeleton from "./skeleton";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { SectionLoader } from "@/components/ui/loading-spinner";
import SimilarSongs from "@/components/partials/common/Songs/SimilarSongs";
import SongPractice from "@/components/partials/common/Songs/SongPractice";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface SongDetailContentProps {
  songId: number;
  activeTab: string;
}

function SongDetailContent({ songId, activeTab }: SongDetailContentProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const version = (router.query.version as string) || latestVersion;

  const { song, isLoading, isError } = useSongDetail(songId);
  const {
    elements,
    practice,
    isLoading: isElementsLoading,
    isError: elementsError,
  } = useSongElements(songId);

  const songPath = "/songs/" + songId;

  return (
    <Stack gap="xl">
      <Inline gap="none" align="center">
        <Link
          href="/songs"
          className="flex items-center gap-1 text-xs text-bpim-muted hover:text-bpim-text transition-colors"
        >
          <ChevronLeft className="h-3 w-3" />
          楽曲一覧
        </Link>
      </Inline>

      {isLoading ? (
        <SongDetailSkeleton />
      ) : isError ? (
        <FetchErrorState error={isError} />
      ) : song ? (
        <>
          <SongMetaCard song={song} elements={elements} />

          <LinkTabs
            label={song.title}
            currentHref={songPath + "/" + activeTab}
            iconOnly
            items={[
              { href: songPath + "/chart", label: t("songDetail.tab.chart"), icon: AudioWaveform },
              { href: songPath + "/similar", label: t("songDetail.tab.similar"), icon: Layers },
              { href: songPath + "/practice", label: t("songDetail.tab.practice"), icon: Dumbbell },
              { href: songPath + "/ranking", label: t("songDetail.tab.ranking"), icon: BarChart3 },
              { href: songPath + "/pattern", label: t("songDetail.tab.pattern"), icon: Music },
            ]}
          />

          {activeTab === "chart" && (
            <ChartTab song={song} />
          )}

          {activeTab === "ranking" && (
            <RankingTab songId={songId} />
          )}

          {activeTab === "similar" && (
            <SimilarSongs songId={songId} version={version} />
          )}

          {activeTab === "practice" && (
            elementsError ? (
              <FetchErrorState error={elementsError} className="min-h-64" />
            ) : isElementsLoading ? (
              <SectionLoader className="py-8" />
            ) : (
              <SongPractice
                practice={practice}
                level={song.difficultyLevel}
              />
            )
          )}

          {activeTab === "pattern" && (
            <PatternTab songId={songId} song={song} />
          )}
        </>
      ) : (
        <Stack foreground="muted" gap="lg" align="center" paddingY="8xl">
          <Music className="h-10 w-10 opacity-30" />
          <Text variant="inherit" as="p" size="sm">
            楽曲が見つかりませんでした
          </Text>
        </Stack>
      )}
    </Stack>
  );
}

export default SongDetailContent;
