import { useEffect } from "react";
import { ChevronDown, ThumbsDown, ThumbsUp } from "lucide-react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { appTabsListVariants, appTabsTriggerVariants } from "@/components/ui/complex/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { RowComponentProps } from "react-window";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { PatternFocus, SongPatternItem } from "@/types/songs/patterns";
import type { VoteType } from "@/types/db";
import { ticketOf, type PlaySide } from "@/utils/songs/laneLayout";
import {
  formatTopRatio,
  getPatternBadge,
  type PatternBadge,
} from "@/utils/songs/patternUtils";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import { PATTERN_FILTERS, type PatternFilter } from "@/types/songs/playOptions";

const BADGE_CLASS: Record<NonNullable<PatternBadge>, string> = {
  normal: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  mirror: "bg-sky-500/20 text-sky-400 border-sky-500/30",
  "r-ran": "bg-orange-500/20 text-orange-400 border-orange-500/30",
};
const BADGE_LABEL_KEY: Record<NonNullable<PatternBadge>, TranslationKey | null> = {
  normal: "songPattern.normal",
  mirror: "songPattern.mirror",
  "r-ran": null,
};

export function PatternBadgeLabel({ badge }: { badge: PatternBadge }) {
  const { t } = useTranslation();
  if (!badge) return null;
  const labelKey = BADGE_LABEL_KEY[badge];
  return (
    <Badge
      variant="outline"
      className={`text-[10px] px-1.5 py-0 ${BADGE_CLASS[badge]}`}
    >
      {labelKey ? t(labelKey) : "R-RAN"}
    </Badge>
  );
}

export const PATTERN_ROW_HEIGHT = 48;

export interface PatternRowProps {
  items: SongPatternItem[];
  side: PlaySide;
  /** その並びで譜面を開く。譜面のない曲では渡さない */
  onOpenChart?: (pattern: string) => void;
  onVote: (pattern: string, voteType: VoteType) => void;
  onDeleteVote: (pattern: string) => void;
  isLoggedIn: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

function PatternSentinelRow({ style, onLoadMore }: { style: React.CSSProperties; onLoadMore: () => void }) {
  const { t } = useTranslation();
  useEffect(() => {
    onLoadMore();
    // センチネルのマウント時にのみ読み込みを発火させるため、onLoadMore の参照変化では再実行しない（空配列）。
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div style={style} className="flex items-center justify-center text-xs text-bpim-muted">
      {t("common.loading")}
    </div>
  );
}

export function PatternListRow({
  index,
  style,
  items,
  side,
  onOpenChart,
  onVote,
  onDeleteVote,
  isLoggedIn,
  hasMore,
  onLoadMore,
}: RowComponentProps<PatternRowProps>) {
  if (hasMore && index === items.length) {
    return <PatternSentinelRow style={style} onLoadMore={onLoadMore} />;
  }

  const item = items[index];
  if (!item) return null;

  const ticket = ticketOf(item.pattern, side);
  const badge = getPatternBadge(ticket);

  function handleVote(voteType: VoteType) {
    if (item.myVote === voteType) {
      onDeleteVote(item.pattern);
    } else {
      onVote(item.pattern, voteType);
    }
  }

  return (
    <div
      style={style}
      className="flex items-center gap-2 px-3 border-b border-bpim-border text-xs"
    >
      <span className="w-7 shrink-0 text-right text-bpim-muted tabular-nums">
        {item.patternRank}
      </span>

      <span className="font-mono font-bold tracking-widest w-14.5 shrink-0">
        {ticket}
      </span>

      <div className="w-13.5 shrink-0">
        <PatternBadgeLabel badge={badge} />
      </div>

      <span className="flex-1 text-right tabular-nums text-bpim-muted">
        {formatTopRatio(item.topRatio)}%
      </span>

      <div className="flex items-center gap-1 shrink-0">
        <button
          disabled={!isLoggedIn}
          onClick={() => handleVote("upvote")}
          className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded transition-colors ${
            item.myVote === "upvote"
              ? "text-emerald-400"
              : "text-bpim-muted hover:text-bpim-text"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <ThumbsUp className="h-3 w-3" />
          <span className="tabular-nums">{item.upvoteCount}</span>
        </button>
        <button
          disabled={!isLoggedIn}
          onClick={() => handleVote("downvote")}
          className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded transition-colors ${
            item.myVote === "downvote"
              ? "text-rose-400"
              : "text-bpim-muted hover:text-bpim-text"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <ThumbsDown className="h-3 w-3" />
          <span className="tabular-nums">{item.downvoteCount}</span>
        </button>
      </div>

      <div className="flex w-12 shrink-0 justify-center">
        {onOpenChart && <ChartButton onClick={() => onOpenChart(item.pattern)} />}
      </div>
    </div>
  );
}

interface FocusTabsProps {
  value: PatternFocus;
  /** 保存した順位のある選択肢（主な要素と全体） */
  choices: { value: PatternFocus; label: string }[];
  /** 「その他」から選べる要素 */
  others: ElementId[];
  onChange: (v: PatternFocus) => void;
}

/** 重視する要素のタブ。主な要素と全体のほかは「その他」から選び、選んだ要素がそのタブの名前になる */
export function FocusTabs({ value, choices, others, onChange }: FocusTabsProps) {
  const otherPicked = others.find((e) => e === value);
  const trigger = (active: boolean) => cn(appTabsTriggerVariants({ visual: "flat" }), "focus-visible:outline-2 focus-visible:outline-bpim-primary", !active && "text-bpim-muted hover:text-bpim-text");
  return (
    <div
      role="radiogroup"
      aria-label="重視する要素"
      className={appTabsListVariants({ visual: "flat" })}
      style={{ gridTemplateColumns: `repeat(${choices.length + (others.length > 0 ? 1 : 0)}, minmax(0, 1fr))` }}
    >
      {choices.map((c) => (
        <button key={c.value} type="button" role="radio" aria-checked={value === c.value} data-state={value === c.value ? "active" : "inactive"} onClick={() => onChange(c.value)} className={trigger(value === c.value)}>
          <span className="min-w-0 truncate">{c.label}</span>
        </button>
      ))}
      {others.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" role="radio" aria-checked={!!otherPicked} data-state={otherPicked ? "active" : "inactive"} className={cn(trigger(!!otherPicked), "gap-1")}>
              <span className="min-w-0 truncate">{otherPicked ? ELEMENT_LABELS[otherPicked] : "その他"}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {others.map((e) => (
              <DropdownMenuItem key={e} onSelect={() => onChange(e)} className="text-xs">
                {ELEMENT_LABELS[e]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

const FILTER_LABELS: Record<PatternFilter, string> = { random: "RANDOM", regular: "正規系", rRandom: "R-RANDOM" };

/** 当たり譜面を、オプションで出る並びに絞るタブ */
export function OptionFilterTabs({ value, onChange }: { value: PatternFilter; onChange: (v: PatternFilter) => void }) {
  const trigger = (active: boolean) => cn(appTabsTriggerVariants({ visual: "flat" }), "focus-visible:outline-2 focus-visible:outline-bpim-primary", !active && "text-bpim-muted hover:text-bpim-text");
  return (
    <div role="radiogroup" aria-label="オプション" className={appTabsListVariants({ visual: "flat" })} style={{ gridTemplateColumns: `repeat(${PATTERN_FILTERS.length}, minmax(0, 1fr))` }}>
      {PATTERN_FILTERS.map((f) => (
        <button key={f} type="button" role="radio" aria-checked={value === f} data-state={value === f ? "active" : "inactive"} onClick={() => onChange(f)} className={trigger(value === f)}>
          <span className="min-w-0 truncate">{FILTER_LABELS[f]}</span>
        </button>
      ))}
    </div>
  );
}

/** その配置で譜面を開くボタン */
export function ChartButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 rounded-md border border-bpim-border px-2 py-0.5 text-xs font-bold text-bpim-muted transition-colors hover:border-bpim-text hover:text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary"
    >
      譜面
    </button>
  );
}

export function PatternTableHeader({ focusLabel }: { focusLabel: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2 px-3 text-[10px] text-bpim-muted border-b border-bpim-border bg-bpim-surface-2 py-2">
      <span className="w-7 shrink-0 text-right">#</span>
      <span className="w-14.5 shrink-0">{t("songPattern.colPattern")}</span>
      <span className="w-13.5 shrink-0">{t("songPattern.colType")}</span>
      <span className="flex-1 text-right">
        {t("songPattern.colTopRatio")}（{focusLabel}）
      </span>
      <span className="w-22 shrink-0 text-center">{t("songPattern.colVote")}</span>
      <span className="w-12 shrink-0 text-center">譜面</span>
    </div>
  );
}

export interface PatternSearchResult {
  topRatio: number | null;
  rank: number | null;
  total: number | null;
}

interface PatternSearchBarProps {
  value: string;
  onChange: (v: string) => void;
  result: PatternSearchResult;
  /** 入力した配置で譜面を開く。7 桁そろうまでと、譜面のない曲では渡さない */
  onOpenChart?: () => void;
  /** 入力欄の右に置く操作 */
  actions: React.ReactNode;
}

export function PatternSearchBar({
  value,
  onChange,
  result,
  onOpenChart,
  actions,
}: PatternSearchBarProps) {
  const { t, tFormat } = useTranslation();
  const badge = value.length === 7 ? getPatternBadge(value) : null;
  const isReady = value.length === 7;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Input
          value={value}
          onChange={(e) =>
            onChange(e.target.value.replace(/[^1-7]/g, "").slice(0, 7))
          }
          placeholder={t("songPattern.placeholder")}
          className="font-mono tracking-widest h-8 text-sm"
          maxLength={7}
        />
        {isReady && <PatternBadgeLabel badge={badge} />}
        {onOpenChart && <ChartButton onClick={onOpenChart} />}
        {actions}
      </div>
      {isReady && (
        <p className="text-xs text-bpim-muted">
          {result.topRatio !== null ? (
            <>
              {t("songPattern.resultTopRatio")}{" "}
              <span className="text-bpim-text font-bold tabular-nums">
                {formatTopRatio(result.topRatio)}%
              </span>
              　{t("songPattern.resultRank")}{" "}
              <span className="text-bpim-text font-bold tabular-nums">
                {tFormat("songPattern.resultRankValue", { rank: result.rank ?? "" })}
              </span>
              　{tFormat("songPattern.resultTotal", { total: result.total ?? "" })}
            </>
          ) : (
            t("songPattern.notInList")
          )}
        </p>
      )}
    </div>
  );
}
