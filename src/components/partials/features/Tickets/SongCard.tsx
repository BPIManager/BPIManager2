import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import VoteButtons from "@/components/ui/complex/feedback/vote-buttons/vote-buttons";
import { useUser } from "@/contexts/users/UserContext";
import ElementChips from "@/components/partials/common/Songs/ElementChips";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { Badge } from "@/components/ui/badge";
import { API_PREFIX } from "@/constants/logic/apiEndpoints";
import { buildChartViewerUrl } from "@/utils/songs/links";
import { formatTopRatio } from "@/utils/songs/patternUtils";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TicketSongResult } from "@/types/tickets";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface SongCardProps {
  song: TicketSongResult;
  totalBpi: number | null;
  /** 投票先の並び（1P で見た並び。2P はチケット番号の左右逆） */
  votePattern: string;
  /** この配置で譜面を開く。譜面のない曲では渡さない */
  onOpenChart?: () => void;
}

function SongCard({ song, totalBpi, votePattern, onOpenChart }: SongCardProps) {
  const { fbUser } = useUser();
  const { t, tFormat } = useTranslation();
  const [myVote, setMyVote] = useState<"upvote" | "downvote" | null>(
    song.myVote,
  );
  const [upvoteCount, setUpvoteCount] = useState(song.upvoteCount);
  const [downvoteCount, setDownvoteCount] = useState(song.downvoteCount);

  const bpiGapPositive = song.bpiGap != null && song.bpiGap > 0;
  const isLoggedIn = !!fbUser;

  const handleVote = useCallback(
    async (voteType: "upvote" | "downvote") => {
      if (!fbUser) return;
      const isUndo = myVote === voteType;
      const prev = { myVote, upvoteCount, downvoteCount };

      if (isUndo) {
        setMyVote(null);
        if (voteType === "upvote") setUpvoteCount((n) => n - 1);
        else setDownvoteCount((n) => n - 1);
      } else {
        if (myVote === "upvote") setUpvoteCount((n) => n - 1);
        if (myVote === "downvote") setDownvoteCount((n) => n - 1);
        setMyVote(voteType);
        if (voteType === "upvote") setUpvoteCount((n) => n + 1);
        else setDownvoteCount((n) => n + 1);
      }

      try {
        const token = await fbUser.getIdToken();
        const url = `${API_PREFIX}/songs/${song.songId}/patterns/${votePattern}/vote`;
        const res = await fetch(url, {
          method: isUndo ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: isUndo ? undefined : JSON.stringify({ voteType }),
        });
        if (!res.ok) throw new Error();
      } catch {
        setMyVote(prev.myVote);
        setUpvoteCount(prev.upvoteCount);
        setDownvoteCount(prev.downvoteCount);
      }
    },
    [fbUser, myVote, upvoteCount, downvoteCount, song.songId, votePattern],
  );

  return (
    <Flex asChild direction="col" gap={3}>
      <DashCard padding="md">
        <Flex align="start" justify="between" gap={2}>
          <Flex direction="col" gap={1} minW={0}>
            <Flex align="center" gap={2} wrap="wrap">
              <Text textStyle="body" numeric tone="muted">
                {song.difficulty} ☆{song.difficultyLevel}
              </Text>
              {bpiGapPositive && (
                <Box asChild textStyle="caption">
                  <Badge variant="warning">
                    {t("tickets.bpiBelowPre")}
                    {song.bpiGap!.toFixed(1)}
                    {t("tickets.bpiBelowSuf")}
                  </Badge>
                </Box>
              )}
            </Flex>
            <Text as="p" textStyle="heading" tone="default" truncate>
              {song.title}
            </Text>
            <Flex align="center" gap={1} wrap="wrap">
              {onOpenChart && (
                <Button variant="outline" size="xs" onClick={onOpenChart}>
                  {t("tickets.viewChart")}
                </Button>
              )}
              {buildChartViewerUrl(song.textage, song.difficulty) && (
                <Surface
                  display="inline-flex"
                  padding="sm"
                  interactive
                  as="a"
                  href={buildChartViewerUrl(song.textage, song.difficulty)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  textStyle="label"
                  tone="muted"
                >
                  Chart Viewer
                </Surface>
              )}
            </Flex>
          </Flex>
          <Flex direction="col" align="end" shrink={0} gap={1}>
            <Text textStyle="body" tone="muted">
              {t("tickets.scoreLabel")}
            </Text>
            <Text textStyle="heading" numeric tone="default">
              {song.bpi != null ? song.bpi.toFixed(2) : t("tickets.notPlayed")}
            </Text>
            {song.exScore != null && (
              <Text textStyle="body" numeric tone="muted">
                EX: {song.exScore}
              </Text>
            )}
          </Flex>
        </Flex>

        <Flex align="center" justify="between" textStyle="body" tone="muted">
          <Flex align="center" gap={2}>
            <Flex as="span" align="baseline" gap={1}>
              {t("tickets.topRatio")}
              <Text textStyle="strong" numeric tone="default">
                {formatTopRatio(song.topRatio)}%
              </Text>
              <Text numeric>
                {tFormat("tickets.rankOf", { rank: song.patternRank })}
              </Text>
              {song.focusElement && (
                <span>（{ELEMENT_LABELS[song.focusElement]}）</span>
              )}
            </Flex>
            <VoteButtons
              upvoteCount={upvoteCount}
              downvoteCount={downvoteCount}
              myVote={myVote}
              disabled={!isLoggedIn}
              onVote={handleVote}
            />
          </Flex>
          {totalBpi != null && song.bpi != null && (
            <span>
              {t("tickets.singleBpi")}{" "}
              <Text
                textStyle="strong"
                numeric
                tone={bpiGapPositive ? "warning" : "default"}
              >
                {song.bpi.toFixed(2)}
              </Text>
            </span>
          )}
        </Flex>

        <ElementChips elements={song.elements} />
      </DashCard>
    </Flex>
  );
}

export default SongCard;
