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
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Stack gap="lg" radius="lg" border="default" surface="base" padding="xl">
      <Inline gap="md" align="start" justify="between">
        <Stack gap="xs" minWidth="0">
          <Inline gap="md" wrap align="center">
            <Text variant="supporting" family="mono">
              {song.difficulty} ☆{song.difficultyLevel}
            </Text>
            {bpiGapPositive && (
              <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30 text-[10px] px-1.5 py-0">
                {t("tickets.bpiBelowPre")}
                {song.bpiGap!.toFixed(1)}
                {t("tickets.bpiBelowSuf")}
              </Badge>
            )}
          </Inline>
          <Text as="p" variant="strong" leading="snug" truncate>
            {song.title}
          </Text>
          <Inline gap="xs" wrap align="center">
            {onOpenChart && (
              <Button
                variant="unstyled"
                radius="control"
                type="button"
                onClick={onOpenChart}
                borderSide="all"
                borderColor="default"
                textSize="10px"
                background="overlay-soft"
                foreground="muted"
                hoverForeground="text"
                hoverBackground="overlay-base"
                transition="colors"
                paddingX="md"
                paddingY="micro"
                focusOutline="primary"
                weight="bold"
              >
                {t("tickets.viewChart")}
              </Button>
            )}
            {buildChartViewerUrl(song.textage, song.difficulty) && (
              <Inline
                asChild
                inline
                border="default"
                paddingX="md"
                paddingY="micro"
              >
                <Text
                  href={buildChartViewerUrl(song.textage, song.difficulty)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  hoverColor="text"
                  transition="colors"
                  className="rounded bg-bpim-overlay/40 hover:bg-bpim-overlay"
                  variant="muted-strong-small"
                  as="a"
                >
                  Chart Viewer
                </Text>
              </Inline>
            )}
          </Inline>
        </Stack>
        <Stack gap="xs" align="end" noShrink>
          <Text variant="supporting">{t("tickets.scoreLabel")}</Text>
          <Text variant="strong" family="mono">
            {song.bpi != null ? song.bpi.toFixed(2) : t("tickets.notPlayed")}
          </Text>
          {song.exScore != null && (
            <Text variant="field-hint" family="mono">
              EX: {song.exScore}
            </Text>
          )}
        </Stack>
      </Inline>

      <Inline asChild align="center" justify="between">
        <Text as="div" variant="supporting">
          <Inline gap="md" align="center">
            <Inline asChild gap="xs" align="baseline">
              <span>
                {t("tickets.topRatio")}
                <Text
                  variant="inherit"
                  weight="bold"
                  color="text"
                  family="mono"
                >
                  {formatTopRatio(song.topRatio)}%
                </Text>
                <Text as="span" variant="inherit" tabular>
                  {tFormat("tickets.rankOf", { rank: song.patternRank })}
                </Text>
                {song.focusElement && (
                  <span>（{ELEMENT_LABELS[song.focusElement]}）</span>
                )}
              </span>
            </Inline>
            <Inline gap="xs" align="center">
              <Button
                variant="unstyled"
                disabled={!isLoggedIn}
                onClick={() => handleVote("upvote")}
                className={`${
                  myVote === "upvote" ? "" : ""
                }disabled:cursor-not-allowed`}
                display={"flex"}
                align={"center"}
                gap={"micro"}
                paddingX={"sm"}
                paddingY={"micro"}
                radius={"base"}
                transition={"colors"}
                foreground={
                  !(myVote === "upvote")
                    ? "muted"
                    : myVote === "upvote"
                      ? "emerald-400"
                      : undefined
                }
                hoverForeground={!(myVote === "upvote") ? "text" : undefined}
                disabledOpacity={40}
              >
                <ThumbsUp className="h-3 w-3" />
                <Text as="span" variant="inherit" tabular>
                  {upvoteCount}
                </Text>
              </Button>
              <Button
                variant="unstyled"
                disabled={!isLoggedIn}
                onClick={() => handleVote("downvote")}
                className={`${
                  myVote === "downvote" ? "" : ""
                }disabled:cursor-not-allowed`}
                display={"flex"}
                align={"center"}
                gap={"micro"}
                paddingX={"sm"}
                paddingY={"micro"}
                radius={"base"}
                transition={"colors"}
                foreground={
                  !(myVote === "downvote")
                    ? "muted"
                    : myVote === "downvote"
                      ? "rose-400"
                      : undefined
                }
                hoverForeground={!(myVote === "downvote") ? "text" : undefined}
                disabledOpacity={40}
              >
                <ThumbsDown className="h-3 w-3" />
                <Text as="span" variant="inherit" tabular>
                  {downvoteCount}
                </Text>
              </Button>
            </Inline>
          </Inline>
          {totalBpi != null && song.bpi != null && (
            <span>
              {t("tickets.singleBpi")}{" "}
              <Text
                variant="inherit"
                as="span"
                className={`font-mono font-bold ${bpiGapPositive ? "text-amber-400" : "text-bpim-text"}`}
              >
                {song.bpi.toFixed(2)}
              </Text>
            </span>
          )}
        </Text>
      </Inline>

      <ElementChips elements={song.elements} />
    </Stack>
  );
}

export default SongCard;
