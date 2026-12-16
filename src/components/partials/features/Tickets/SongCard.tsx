import { useState, useCallback } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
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
    <Flex asChild p={4} direction="col" gap={3}>
      <DashCard>
        <Flex align="start" justify="between" gap={2}>
          <Flex direction="col" gap={1} minW={0}>
            <Flex align="center" gap={2} wrap="wrap">
              <Text fontSize="xs" color="bpim-muted" fontFamily="mono">
                {song.difficulty} ☆{song.difficultyLevel}
              </Text>
              {bpiGapPositive && (
                <Box
                  asChild
                  bg="amber-500/15"
                  color="amber-400"
                  borderColor="amber-500/30"
                  fontSize="2xs"
                  px={1.5}
                  py={0}
                >
                  <Badge>
                    {t("tickets.bpiBelowPre")}
                    {song.bpiGap!.toFixed(1)}
                    {t("tickets.bpiBelowSuf")}
                  </Badge>
                </Box>
              )}
            </Flex>
            <Text
              as="p"
              fontWeight="bold"
              color="bpim-text"
              fontSize="sm"
              leading="snug"
              truncate
            >
              {song.title}
            </Text>
            <Flex align="center" gap={1} wrap="wrap">
              {onOpenChart && (
                <Flex
                  as="button"
                  inline
                  type="button"
                  onClick={onOpenChart}
                  rounded
                  border
                  borderColor="bpim-border"
                  px={2}
                  py={0.5}
                  fontSize="2xs"
                  fontWeight="bold"
                  bg="bpim-overlay/40"
                  color="bpim-muted"
                  transition="colors"
                  _hover={{ color: "bpim-text", bg: "bpim-overlay" }}
                  _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
                >
                  {t("tickets.viewChart")}
                </Flex>
              )}
              {buildChartViewerUrl(song.textage, song.difficulty) && (
                <Flex
                  as="a"
                  inline
                  href={buildChartViewerUrl(song.textage, song.difficulty)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  rounded
                  border
                  borderColor="bpim-border"
                  px={2}
                  py={0.5}
                  fontSize="2xs"
                  fontWeight="bold"
                  bg="bpim-overlay/40"
                  color="bpim-muted"
                  transition="colors"
                  _hover={{ color: "bpim-text", bg: "bpim-overlay" }}
                >
                  Chart Viewer
                </Flex>
              )}
            </Flex>
          </Flex>
          <Flex direction="col" align="end" shrink={0} gap={1}>
            <Text fontSize="xs" color="bpim-muted">
              {t("tickets.scoreLabel")}
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="bold"
              color="bpim-text"
            >
              {song.bpi != null ? song.bpi.toFixed(2) : t("tickets.notPlayed")}
            </Text>
            {song.exScore != null && (
              <Text fontFamily="mono" fontSize="xs" color="bpim-muted">
                EX: {song.exScore}
              </Text>
            )}
          </Flex>
        </Flex>

        <Flex align="center" justify="between" fontSize="xs" color="bpim-muted">
          <Flex align="center" gap={2}>
            <Flex as="span" align="baseline" gap={1}>
              {t("tickets.topRatio")}
              <Text fontFamily="mono" color="bpim-text" fontWeight="bold">
                {formatTopRatio(song.topRatio)}%
              </Text>
              <Text tabularNums>
                {tFormat("tickets.rankOf", { rank: song.patternRank })}
              </Text>
              {song.focusElement && (
                <span>（{ELEMENT_LABELS[song.focusElement]}）</span>
              )}
            </Flex>
            <Flex align="center" gap={1}>
              <Flex
                as="button"
                disabled={!isLoggedIn}
                onClick={() => handleVote("upvote")}
                align="center"
                gap={0.5}
                px={1.5}
                py={0.5}
                rounded
                transition="colors"
                color={myVote === "upvote" ? "emerald-400" : "bpim-muted"}
                _hover={{
                  color: myVote === "upvote" ? undefined : "bpim-text",
                }}
                _disabled={{ opacity: 40, cursor: "not-allowed" }}
              >
                <Box as={ThumbsUp} h={3} w={3} />
                <Text tabularNums>{upvoteCount}</Text>
              </Flex>
              <Flex
                as="button"
                disabled={!isLoggedIn}
                onClick={() => handleVote("downvote")}
                align="center"
                gap={0.5}
                px={1.5}
                py={0.5}
                rounded
                transition="colors"
                color={myVote === "downvote" ? "rose-400" : "bpim-muted"}
                _hover={{
                  color: myVote === "downvote" ? undefined : "bpim-text",
                }}
                _disabled={{ opacity: 40, cursor: "not-allowed" }}
              >
                <Box as={ThumbsDown} h={3} w={3} />
                <Text tabularNums>{downvoteCount}</Text>
              </Flex>
            </Flex>
          </Flex>
          {totalBpi != null && song.bpi != null && (
            <span>
              {t("tickets.singleBpi")}{" "}
              <Text
                fontFamily="mono"
                fontWeight="bold"
                color={bpiGapPositive ? "amber-400" : "bpim-text"}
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
