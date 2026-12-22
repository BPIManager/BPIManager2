import { useRouter } from "next/router";
import Link from "next/link";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  AppTabsList,
  AppTabsTrigger,
} from "@/components/ui/complex/navigation/tabs/tabs";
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
import PatternTab from "@/components/partials/common/Songs/Pattern";
import SongMetaCard from "./ui";
import SongDetailSkeleton from "./skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { SectionLoader } from "@/components/ui/loading-spinner";
import SimilarSongs from "@/components/partials/common/Songs/SimilarSongs";
import SongPractice from "@/components/partials/common/Songs/SongPractice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

interface SongDetailContentProps {
  songId: number;
  activeTab: string;
}

function SongDetailContent({ songId, activeTab }: SongDetailContentProps) {
  const router = useRouter();
  const version = (router.query.version as string) || latestVersion;

  const { song, isLoading, isError } = useSongDetail(songId);
  const {
    elements,
    practice,
    isLoading: isElementsLoading,
    isError: elementsError,
  } = useSongElements(songId);

  function handleTabChange(tab: string) {
    router.push(`/songs/${songId}/${tab}`);
  }

  return (
    <Flex direction="col" gap={4}>
      <Flex align="center">
        <TextLink
          variant="quiet"
          asChild
          align="center"
          gap={1}
          textStyle="body"
          tone="muted"
        >
          <Link href="/songs">
            <Box as={ChevronLeft} h={3} w={3} />
            楽曲一覧
          </Link>
        </TextLink>
      </Flex>

      {isLoading ? (
        <SongDetailSkeleton />
      ) : isError ? (
        <FetchErrorState error={isError} />
      ) : song ? (
        <>
          <SongMetaCard song={song} elements={elements} />

          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <AppTabsList visual="card" cols={5}>
              {[
                { value: "chart", label: "譜面", icon: AudioWaveform },
                { value: "similar", label: "類似楽曲", icon: Layers },
                { value: "practice", label: "練習曲", icon: Dumbbell },
                { value: "ranking", label: "ランキング", icon: BarChart3 },
                { value: "pattern", label: "当たり譜面", icon: Music },
              ].map((t) => (
                <AppTabsTrigger
                  key={t.value}
                  value={t.value}
                  visual="card"
                  icon={t.icon}
                  iconOnly
                >
                  {t.label}
                </AppTabsTrigger>
              ))}
            </AppTabsList>

            <TabsContent value="chart">
              <ChartTab song={song} />
            </TabsContent>

            <TabsContent value="ranking">
              <RankingTab songId={songId} />
            </TabsContent>

            <TabsContent value="similar">
              <SimilarSongs songId={songId} version={version} />
            </TabsContent>

            <TabsContent value="practice">
              {elementsError ? (
                <Box asChild minH={64}>
                  <FetchErrorState error={elementsError} />
                </Box>
              ) : isElementsLoading ? (
                <Box asChild padY="2xl">
                  <SectionLoader />
                </Box>
              ) : (
                <SongPractice
                  practice={practice}
                  level={song.difficultyLevel}
                />
              )}
            </TabsContent>

            <TabsContent value="pattern">
              <PatternTab songId={songId} song={song} withPlayOptions />
            </TabsContent>
          </Tabs>
        </>
      ) : (
        <Flex direction="col" align="center" gap={3} padY="4xl" tone="muted">
          <Box as={Music} h={10} w={10} dim="strong" />
          <Text as="p" textStyle="lead">
            楽曲が見つかりませんでした
          </Text>
        </Flex>
      )}
    </Flex>
  );
}

export default SongDetailContent;
