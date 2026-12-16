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
import DashCard from "@/components/ui/complex/dash-card";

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
  const [myVote, setMyVote] = useState<"upvote" | "downvote" | null>(song.myVote);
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
    <DashCard className="p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-bpim-muted font-mono">
              {song.difficulty} ☆{song.difficultyLevel}
            </span>
            {bpiGapPositive && (
              <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30 text-2xs px-1.5 py-0">
                {t("tickets.bpiBelowPre")}{song.bpiGap!.toFixed(1)}{t("tickets.bpiBelowSuf")}
              </Badge>
            )}
          </div>
          <p className="font-bold text-bpim-text text-sm leading-snug truncate">
            {song.title}
          </p>
          <div className="flex items-center gap-1 flex-wrap">
            {onOpenChart && (
              <button
                type="button"
                onClick={onOpenChart}
                className="inline-flex rounded border border-bpim-border px-2 py-0.5 text-2xs font-bold bg-bpim-overlay/40 text-bpim-muted hover:text-bpim-text hover:bg-bpim-overlay transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary"
              >
                {t("tickets.viewChart")}
              </button>
            )}
            {buildChartViewerUrl(song.textage, song.difficulty) && (
              <a
                href={buildChartViewerUrl(song.textage, song.difficulty)!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded border border-bpim-border px-2 py-0.5 text-2xs font-bold bg-bpim-overlay/40 text-bpim-muted hover:text-bpim-text hover:bg-bpim-overlay transition-colors"
              >
                Chart Viewer
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end shrink-0 gap-1">
          <span className="text-xs text-bpim-muted">{t("tickets.scoreLabel")}</span>
          <span className="font-mono text-sm font-bold text-bpim-text">
            {song.bpi != null ? song.bpi.toFixed(2) : t("tickets.notPlayed")}
          </span>
          {song.exScore != null && (
            <span className="font-mono text-xs text-bpim-muted">
              EX: {song.exScore}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-bpim-muted">
        <div className="flex items-center gap-2">
          <span className="flex items-baseline gap-1">
            {t("tickets.topRatio")}
            <span className="font-mono text-bpim-text font-bold">
              {formatTopRatio(song.topRatio)}%
            </span>
            <span className="tabular-nums">
              {tFormat("tickets.rankOf", { rank: song.patternRank })}
            </span>
            {song.focusElement && <span>（{ELEMENT_LABELS[song.focusElement]}）</span>}
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled={!isLoggedIn}
              onClick={() => handleVote("upvote")}
              className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded transition-colors ${
                myVote === "upvote"
                  ? "text-emerald-400"
                  : "text-bpim-muted hover:text-bpim-text"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <ThumbsUp className="h-3 w-3" />
              <span className="tabular-nums">{upvoteCount}</span>
            </button>
            <button
              disabled={!isLoggedIn}
              onClick={() => handleVote("downvote")}
              className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded transition-colors ${
                myVote === "downvote"
                  ? "text-rose-400"
                  : "text-bpim-muted hover:text-bpim-text"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <ThumbsDown className="h-3 w-3" />
              <span className="tabular-nums">{downvoteCount}</span>
            </button>
          </div>
        </div>
        {totalBpi != null && song.bpi != null && (
          <span>
            {t("tickets.singleBpi")}{" "}
            <span
              className={`font-mono font-bold ${bpiGapPositive ? "text-amber-400" : "text-bpim-text"}`}
            >
              {song.bpi.toFixed(2)}
            </span>
          </span>
        )}
      </div>

      <ElementChips elements={song.elements} />
    </DashCard>
  );
}

export default SongCard;
