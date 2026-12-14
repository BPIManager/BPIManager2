import type { TopSong, TopSongImproved } from "@/types/stats/monthlyReview";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getRankDetail, AAA_RATIO } from "@/constants/iidx/rankBorders";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export const styles = `
  @keyframes titleIn  { from{opacity:0;letter-spacing:0.6em} to{opacity:1;letter-spacing:0.2em} }
  @keyframes rowIn    { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }
  @keyframes moreIn   { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
`;

export const DIFF_COLORS: Record<string, string> = {
  HYPER: "#f59e0b",
  ANOTHER: "#ef4444",
  LEGGENDARIA: "#a855f7",
};
export const DIFF_LABELS: Record<string, string> = {
  HYPER: "H",
  ANOTHER: "A",
  LEGGENDARIA: "L",
};

export const PAGE = 5;

export function RankLabel({ rank }: { rank: number }) {
  const { tFormat } = useTranslation();
  return (
    <Text
      style={{ color: "rgba(255,255,255,0.3)" }}
      variant="inherit"
      size="9px"
      tabular
    >
      {tFormat("monthlyReview.topSongs.rankLabel", { rank: String(rank) })}
    </Text>
  );
}

export function ScoreSubline({
  song,
  accent,
}: {
  song: TopSong | TopSongImproved;
  accent: string;
}) {
  const maxEx = song.notes * 2;
  const rd = getRankDetail(song.exScore, maxEx);
  const aboveAaa = song.exScore - Math.ceil(maxEx * AAA_RATIO);
  const isAaaOrAbove = aboveAaa >= 0;
  return (
    <Inline paddingLeft="7" gap="md" wrap align="center">
      <Text
        style={{ color: "rgba(255,255,255,0.5)" }}
        variant="inherit"
        size="xs"
        family="mono"
        tabular
      >
        {song.exScore.toLocaleString()}
      </Text>
      {isAaaOrAbove ? (
        <Text
          paddingX="xs"
          paddingY="micro"
          className="rounded"
          style={{ background: `${accent}22`, color: accent }}
          variant="inherit"
          size="9px"
          weight="bold"
        >
          AAA +{aboveAaa}
        </Text>
      ) : (
        <Text
          paddingX="xs"
          paddingY="micro"
          className="rounded"
          style={{
            background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.4)",
          }}
          variant="inherit"
          size="9px"
          weight="bold"
        >
          {rd.label} +{rd.surplus}
        </Text>
      )}
      {song.rank > 0 && <RankLabel rank={song.rank} />}
    </Inline>
  );
}
