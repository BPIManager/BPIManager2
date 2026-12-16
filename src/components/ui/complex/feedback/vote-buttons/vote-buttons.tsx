import { ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/utils";

export type VoteKind = "upvote" | "downvote";

export interface VoteButtonsProps {
  upvoteCount: number;
  downvoteCount: number;
  /** 自分の投票。押した側を色付きにする */
  myVote?: VoteKind | null;
  /** ログインしていない等で押せない */
  disabled?: boolean;
  onVote: (kind: VoteKind) => void;
  className?: string;
}

const KIND = {
  upvote: { icon: ThumbsUp, active: "text-bpim-success", label: "役に立った" },
  downvote: {
    icon: ThumbsDown,
    active: "text-bpim-danger",
    label: "役に立たなかった",
  },
} as const;

/** 投稿への 👍・👎 と件数 */
export default function VoteButtons({
  upvoteCount,
  downvoteCount,
  myVote,
  disabled,
  onVote,
  className,
}: VoteButtonsProps) {
  const counts = { upvote: upvoteCount, downvote: downvoteCount };
  return (
    <div className={cn("flex shrink-0 items-center gap-1", className)}>
      {(["upvote", "downvote"] as const).map((kind) => {
        const { icon: Icon, active, label } = KIND[kind];
        const on = myVote === kind;
        return (
          <button
            key={kind}
            type="button"
            disabled={disabled}
            onClick={() => onVote(kind)}
            aria-pressed={on}
            aria-label={label}
            className={cn(
              "flex items-center gap-0.5 rounded px-2 py-1 text-2xs transition-colors outline-none focus-visible:outline-2 focus-visible:outline-bpim-primary disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none",
              on ? active : "text-bpim-muted hover:text-bpim-text",
            )}
          >
            <Icon className="h-3 w-3" aria-hidden />
            <span className="font-mono tabular-nums">{counts[kind]}</span>
          </button>
        );
      })}
    </div>
  );
}
