import { rankSpan } from "@/utils/songs/rankSpan";

export interface RankReachProps {
  exScore: number;
  /** 理論値（ノーツ数の 2 倍） */
  maxScore: number;
}

/** 今のDJ RANKから次のランクまでのどこにいるか。左に超過分、右に不足分、間の棒が進み具合 */
export default function RankReach({ exScore, maxScore }: RankReachProps) {
  const { from, to, ratio } = rankSpan(exScore, maxScore);
  return (
    <span className="flex w-full max-w-72 min-w-0 items-center gap-1.5 font-num text-2xs tabular-nums sm:grid sm:grid-cols-[3.25rem_1fr_3.25rem]">
      <span className="shrink-0 whitespace-nowrap">
        <span className="font-bold text-bpim-text">{from.label}</span>
        <span className="text-bpim-muted">+{from.value}</span>
      </span>
      <span
        aria-hidden
        className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-bpim-overlay"
      >
        <span
          className="block h-full origin-left bg-bpim-primary"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </span>
      <span className="shrink-0 whitespace-nowrap text-bpim-muted max-[340px]:hidden">
        {to.label}-{to.value}
      </span>
    </span>
  );
}
