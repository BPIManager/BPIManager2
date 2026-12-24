import { useMemo } from "react";
import ElementBars from "@/components/ui/complex/iidx/element-bars/element-bars";
import { buildTextageUrl, buildChartViewerUrl } from "@/utils/songs/links";
import type { SongElement } from "@/types/songs/songElements";
import type { SongListItem } from "@/types/songs/songInfo";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { ExternalLink } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";

// ---- helpers ----------------------------------------------------------------

function buildYouTubeUrl(song: SongListItem): string {
  const sanitizedTitle = song.title.replace(/-/g, "");
  const query = encodeURIComponent(`${sanitizedTitle} IIDX`);
  return `https://www.youtube.com/results?search_query=${query}`;
}

// ---- SongMetaCard -----------------------------------------------------------

interface SongMetaCardProps {
  song: SongListItem;
  /** 要素の強さ（読み込み中や、解析していない譜面では空） */
  elements: SongElement[];
}

function SongMetaCard({ song, elements }: SongMetaCardProps) {
  const textage1pUrl = useMemo(() => buildTextageUrl(song.textage, 1), [song]);
  const textage2pUrl = useMemo(() => buildTextageUrl(song.textage, 2), [song]);
  const chartViewerUrl = useMemo(
    () => buildChartViewerUrl(song.textage, song.difficulty),
    [song],
  );
  const youtubeUrl = useMemo(() => buildYouTubeUrl(song), [song]);

  const links = [
    { label: "textage 1P", href: textage1pUrl },
    { label: "textage 2P", href: textage2pUrl },
    { label: "Chart Viewer", href: chartViewerUrl },
    { label: "YouTube", href: youtubeUrl },
  ].filter((l): l is { label: string; href: string } => !!l.href);
  const scores = [
    { label: "WR", score: song.wrScore },
    { label: "皆伝平均", score: song.kaidenAvg },
  ].flatMap(({ label, score }) =>
    score ? [{ label, value: String(score) }] : [],
  );

  return (
    <DashCard gap={4}>
      <Flex align="center" gap={2}>
        <DifficultyChip difficulty={song.difficulty} shape="level">
          {song.difficultyLevel}
        </DifficultyChip>
        <Text as="h1" minW={0} textStyle="title" tone="default">
          {song.title}
        </Text>
      </Flex>
      <CardFigure
        tone="primary"
        value={String(song.notes)}
        label="ノーツ"
        sub={`BPM ${song.bpm}`}
        aside={scores}
      />
      <Flex as="section" direction="col" gap={2} rule="top" padT="lg">
        <Text as="h2" textStyle="bodyStrong" tone="default">
          楽曲内評価
        </Text>
        {song.elements ? (
          <ElementBars elements={elements} songId={song.songId} />
        ) : (
          <Text as="p" textStyle="body" tone="muted">
            この譜面はまだ解析していません
          </Text>
        )}
      </Flex>
      <Flex wrap="wrap" gapX={4} gapY={2} rule="top" padT="lg">
        {links.map(({ label, href }) => (
          <TextLink
            key={label}
            variant="quiet"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            display="inline-flex"
            align="center"
            gap={1}
            textStyle="bodyStrong"
            tone="muted"
          >
            {label}
            <Box as={ExternalLink} h={3} w={3} aria-hidden />
          </TextLink>
        ))}
      </Flex>
    </DashCard>
  );
}

export default SongMetaCard;
