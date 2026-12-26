import { playWhenVisible } from "@/lib/motion";
import { rankSpan } from "@/utils/songs/rankSpan";
import type { NextTarget } from "@/utils/songs/nextTarget";
import { useTranslation } from "@/hooks/common/useTranslation";

export interface RankReachProps {
  exScore: number;
  /** 理論値（ノーツ数の 2 倍） */
  maxScore: number;
  /** 棒の右端にする次の目標 */
  target: NextTarget;
}

/**
 * 今のDJ RANKの超過分と理論値・次のランクまでの不足分、次の目標までの進み具合の棒。
 * 狭いところでは数字だけを 1 行に並べ、棒はその下に敷く。棒は画面に入ったときに左から伸びる
 */
export default function RankReach({
  exScore,
  maxScore,
  target,
}: RankReachProps) {
  const { tFormat } = useTranslation();
  const { from, to } = rankSpan(exScore, maxScore);
  const reached = target.shortage <= 0 && target.ratio === 1;
  // 「MAX-n」（理論値からの差）と見分けがつくよう、不足分は引き算でなく「〜まで」で書く
  const [before, after] = reached
    ? ["", ` +${-target.shortage}`]
    : tFormat("rankReach.toTarget", { count: target.shortage }).split(
        "{label}",
      );
  return (
    <span className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-1 sm:gap-x-1.5 gap-y-0.5 font-num text-2xs whitespace-nowrap tabular-nums max-sm:tracking-tight sm:max-w-md sm:grid-cols-[3.25rem_3.25rem_1fr_5.5rem]">
      <span>
        <span className="font-bold text-bpim-text">{from.label}</span>
        <span className="text-bpim-muted">+{from.value}</span>
      </span>
      <span className="truncate text-bpim-muted max-[360px]:hidden">
        {to.label}-{to.value}
      </span>
      <span
        aria-hidden
        className="order-last col-span-full h-1 min-w-0 overflow-hidden rounded-full bg-bpim-overlay sm:order-none sm:col-span-1"
      >
        <span
          // 続きを読み足す一覧でも伸びるところが見えるよう、画面に入ってから動かす
          ref={playWhenVisible}
          data-capture-no-anim="keep"
          className="block h-full origin-left animate-[bpimBarInX_0.75s_var(--ease-boing)_backwards] bg-bpim-primary transition-transform duration-750 ease-boing motion-reduce:animate-none motion-reduce:transition-none"
          style={{ transform: `scaleX(${target.ratio})` }}
        />
      </span>
      <span className="col-start-3 text-right sm:col-start-auto sm:text-left">
        <span className="text-bpim-muted">{before}</span>
        <span className="font-bold text-bpim-text">{target.label}</span>
        <span className="text-bpim-muted">{after}</span>
      </span>
    </span>
  );
}
