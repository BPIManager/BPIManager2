import { useEffect } from "react";
import { ChevronDown, ThumbsDown, ThumbsUp } from "lucide-react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import {
  appTabsListVariants,
  appTabsTriggerVariants,
} from "@/components/ui/complex/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const BADGE_CLASS: Record<NonNullable<PatternBadge>, string> = {
  normal: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  mirror: "bg-sky-500/20 text-sky-400 border-sky-500/30",
  "r-ran": "bg-orange-500/20 text-orange-400 border-orange-500/30",
};
const BADGE_LABEL_KEY: Record<
  NonNullable<PatternBadge>,
  TranslationKey | null
> = {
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

function PatternSentinelRow({
  style,
  onLoadMore,
}: {
  style: React.CSSProperties;
  onLoadMore: () => void;
}) {
  const { t } = useTranslation();
  useEffect(() => {
    onLoadMore();
    // センチネルのマウント時にのみ読み込みを発火させるため、onLoadMore の参照変化では再実行しない（空配列）。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Inline asChild align="center" justify="center">
      <Text style={style} as="div" variant="supporting">
        {t("common.loading")}
      </Text>
    </Inline>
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
    <Inline
      style={style}
      borderSide="bottom"
      textSize="xs"
      gap="md"
      align="center"
      paddingX="lg"
      border="default"
    >
      <Text
        width="7"
        variant="inherit"
        color="muted"
        align="right"
        noShrink
        tabular
      >
        {item.patternRank}
      </Text>

      <Text
        className="w-14.5"
        variant="inherit"
        weight="bold"
        tracking="widest"
        family="mono"
        noShrink
      >
        {ticket}
      </Text>

      <div className="w-13.5 shrink-0">
        <PatternBadgeLabel badge={badge} />
      </div>

      <Text grow variant="inherit" color="muted" align="right" tabular>
        {formatTopRatio(item.topRatio)}%
      </Text>

      <Inline gap="xs" align="center" noShrink>
        <Button
          variant="unstyled"
          disabled={!isLoggedIn}
          onClick={() => handleVote("upvote")}
          className={`${
            item.myVote === "upvote" ? "" : ""
          }disabled:cursor-not-allowed`}
          display={"flex"}
          align={"center"}
          gap={"micro"}
          paddingX={"sm"}
          paddingY={"micro"}
          radius={"base"}
          transition={"colors"}
          foreground={
            !(item.myVote === "upvote")
              ? "muted"
              : item.myVote === "upvote"
                ? "emerald-400"
                : undefined
          }
          hoverForeground={!(item.myVote === "upvote") ? "text" : undefined}
          disabledOpacity={40}
        >
          <ThumbsUp className="h-3 w-3" />
          <Text as="span" variant="inherit" tabular>
            {item.upvoteCount}
          </Text>
        </Button>
        <Button
          variant="unstyled"
          disabled={!isLoggedIn}
          onClick={() => handleVote("downvote")}
          className={`${
            item.myVote === "downvote" ? "" : ""
          }disabled:cursor-not-allowed`}
          display={"flex"}
          align={"center"}
          gap={"micro"}
          paddingX={"sm"}
          paddingY={"micro"}
          radius={"base"}
          transition={"colors"}
          foreground={
            !(item.myVote === "downvote")
              ? "muted"
              : item.myVote === "downvote"
                ? "rose-400"
                : undefined
          }
          hoverForeground={!(item.myVote === "downvote") ? "text" : undefined}
          disabledOpacity={40}
        >
          <ThumbsDown className="h-3 w-3" />
          <Text as="span" variant="inherit" tabular>
            {item.downvoteCount}
          </Text>
        </Button>
      </Inline>

      <Inline width="12" gap="none" align="stretch" justify="center" noShrink>
        {onOpenChart && (
          <ChartButton onClick={() => onOpenChart(item.pattern)} />
        )}
      </Inline>
    </Inline>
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
export function FocusTabs({
  value,
  choices,
  others,
  onChange,
}: FocusTabsProps) {
  const otherPicked = others.find((e) => e === value);
  const trigger = (active: boolean) =>
    cn(
      appTabsTriggerVariants({ visual: "flat" }),
      "focus-visible:outline-2 focus-visible:outline-bpim-primary",
      !active && "text-bpim-muted hover:text-bpim-text",
    );
  return (
    <div
      role="radiogroup"
      aria-label="重視する要素"
      className={appTabsListVariants({ visual: "flat" })}
      style={{
        gridTemplateColumns: `repeat(${choices.length + (others.length > 0 ? 1 : 0)}, minmax(0, 1fr))`,
      }}
    >
      {choices.map((c) => (
        <Button
          variant="unstyled"
          key={c.value}
          type="button"
          role="radio"
          aria-checked={value === c.value}
          data-state={value === c.value ? "active" : "inactive"}
          onClick={() => onChange(c.value)}
          className={trigger(value === c.value)}
        >
          <Text as="span" variant="inherit" minWidth="0" truncate>
            {c.label}
          </Text>
        </Button>
      ))}
      {others.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="unstyled"
              type="button"
              role="radio"
              aria-checked={!!otherPicked}
              data-state={otherPicked ? "active" : "inactive"}
              className={cn(trigger(!!otherPicked), "")}
              gap={"xs"}
            >
              <Text as="span" variant="inherit" minWidth="0" truncate>
                {otherPicked ? ELEMENT_LABELS[otherPicked] : "その他"}
              </Text>
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {others.map((e) => (
              <DropdownMenuItem
                key={e}
                onSelect={() => onChange(e)}
                className="text-xs"
              >
                {ELEMENT_LABELS[e]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

const FILTER_LABELS: Record<PatternFilter, string> = {
  random: "RANDOM",
  regular: "正規系",
  rRandom: "R-RANDOM",
};

/** 当たり譜面を、オプションで出る並びに絞るタブ */
export function OptionFilterTabs({
  value,
  onChange,
}: {
  value: PatternFilter;
  onChange: (v: PatternFilter) => void;
}) {
  const trigger = (active: boolean) =>
    cn(
      appTabsTriggerVariants({ visual: "flat" }),
      "focus-visible:outline-2 focus-visible:outline-bpim-primary",
      !active && "text-bpim-muted hover:text-bpim-text",
    );
  return (
    <div
      role="radiogroup"
      aria-label="オプション"
      className={appTabsListVariants({ visual: "flat" })}
      style={{
        gridTemplateColumns: `repeat(${PATTERN_FILTERS.length}, minmax(0, 1fr))`,
      }}
    >
      {PATTERN_FILTERS.map((f) => (
        <Button
          variant="unstyled"
          key={f}
          type="button"
          role="radio"
          aria-checked={value === f}
          data-state={value === f ? "active" : "inactive"}
          onClick={() => onChange(f)}
          className={trigger(value === f)}
        >
          <Text as="span" variant="inherit" minWidth="0" truncate>
            {FILTER_LABELS[f]}
          </Text>
        </Button>
      ))}
    </div>
  );
}

/** その配置で譜面を開くボタン */
export function ChartButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="unstyled"
      radius="control"
      type="button"
      onClick={onClick}
      borderSide="all"
      borderColor="default"
      textSize="xs"
      foreground="muted"
      transition="colors"
      hoverBorderColor="text"
      hoverForeground="text"
      noShrink
      paddingX="md"
      paddingY="micro"
      focusOutline="primary"
      weight="bold"
    >
      譜面
    </Button>
  );
}

export function PatternTableHeader({ focusLabel }: { focusLabel: string }) {
  const { t } = useTranslation();
  return (
    <Inline
      asChild
      align="center"
      gap="md"
      paddingX="lg"
      border="default"
      surface="raised"
      paddingY="md"
    >
      <Text className="border-b" as="div" variant="caption">
        <Text width="7" variant="inherit" align="right" noShrink>
          #
        </Text>
        <Text variant="inherit" as="span" noShrink className="w-14.5">
          {t("songPattern.colPattern")}
        </Text>
        <Text variant="inherit" as="span" noShrink className="w-13.5">
          {t("songPattern.colType")}
        </Text>
        <Text grow variant="inherit" align="right">
          {t("songPattern.colTopRatio")}（{focusLabel}）
        </Text>
        <Text width="22" variant="inherit" align="center" noShrink>
          {t("songPattern.colVote")}
        </Text>
        <Text width="12" variant="inherit" align="center" noShrink>
          譜面
        </Text>
      </Text>
    </Inline>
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
    <Stack gap="md">
      <Inline gap="md" align="center">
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
      </Inline>
      {isReady && (
        <Text as="p" variant="supporting">
          {result.topRatio !== null ? (
            <>
              {t("songPattern.resultTopRatio")}{" "}
              <Text variant="inherit" weight="bold" color="text" tabular>
                {formatTopRatio(result.topRatio)}%
              </Text>
              　{t("songPattern.resultRank")}{" "}
              <Text variant="inherit" weight="bold" color="text" tabular>
                {tFormat("songPattern.resultRankValue", {
                  rank: result.rank ?? "",
                })}
              </Text>
              　
              {tFormat("songPattern.resultTotal", {
                total: result.total ?? "",
              })}
            </>
          ) : (
            t("songPattern.notInList")
          )}
        </Text>
      )}
    </Stack>
  );
}
