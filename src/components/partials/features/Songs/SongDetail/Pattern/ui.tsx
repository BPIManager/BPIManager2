import { useEffect } from "react";
import { ChevronDown, ThumbsDown, ThumbsUp } from "lucide-react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import {
  appTabsListVariants,
  appTabsTriggerVariants,
} from "@/components/ui/complex/navigation/tabs/tabs";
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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
    <Box asChild textStyle="caption" padX="sm" padY="none">
      <Badge variant="outline" className={BADGE_CLASS[badge]}>
        {labelKey ? t(labelKey) : "R-RAN"}
      </Badge>
    </Box>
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
    <Flex
      style={style}
      align="center"
      justify="center"
      textStyle="body"
      tone="muted"
    >
      {t("common.loading")}
    </Flex>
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
    <Surface
      display="flex"
      variant="divided"
      padding="sm"
      style={style}
      align="center"
      gap={2}
      textStyle="body"
    >
      <Text w={7} shrink={0} textAlign="right" numeric tone="muted">
        {item.patternRank}
      </Text>

      <Text textStyle="strong" numeric w={14.5} shrink={0}>
        {ticket}
      </Text>

      <Box w={13.5} shrink={0}>
        <PatternBadgeLabel badge={badge} />
      </Box>

      <Text flex={1} textAlign="right" numeric tone="muted">
        {formatTopRatio(item.topRatio)}%
      </Text>

      <Flex align="center" gap={1} shrink={0}>
        <Flex
          as="button"
          disabled={!isLoggedIn}
          onClick={() => handleVote("upvote")}
          align="center"
          gap={0.5}
          padX="sm"
          padY="xs"
          rounded
          transition="colors"
          tone={item.myVote === "upvote" ? "success" : "muted"}
          _hover={{ color: item.myVote === "upvote" ? undefined : "bpim-text" }}
          _disabled={{ opacity: 40, cursor: "not-allowed" }}
        >
          <Box as={ThumbsUp} h={3} w={3} />
          <Text numeric>{item.upvoteCount}</Text>
        </Flex>
        <Flex
          as="button"
          disabled={!isLoggedIn}
          onClick={() => handleVote("downvote")}
          align="center"
          gap={0.5}
          padX="sm"
          padY="xs"
          rounded
          transition="colors"
          tone={item.myVote === "downvote" ? "danger" : "muted"}
          _hover={{
            color: item.myVote === "downvote" ? undefined : "bpim-text",
          }}
          _disabled={{ opacity: 40, cursor: "not-allowed" }}
        >
          <Box as={ThumbsDown} h={3} w={3} />
          <Text numeric>{item.downvoteCount}</Text>
        </Flex>
      </Flex>

      <Flex w={12} shrink={0} justify="center">
        {onOpenChart && (
          <ChartButton onClick={() => onOpenChart(item.pattern)} />
        )}
      </Flex>
    </Surface>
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
        <button
          key={c.value}
          type="button"
          role="radio"
          aria-checked={value === c.value}
          data-state={value === c.value ? "active" : "inactive"}
          onClick={() => onChange(c.value)}
          className={trigger(value === c.value)}
        >
          <Text minW={0} truncate>
            {c.label}
          </Text>
        </button>
      ))}
      {others.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Box
              as="button"
              type="button"
              role="radio"
              aria-checked={!!otherPicked}
              data-state={otherPicked ? "active" : "inactive"}
              gap={1}
              className={trigger(!!otherPicked)}
            >
              <Text minW={0} truncate>
                {otherPicked ? ELEMENT_LABELS[otherPicked] : "その他"}
              </Text>
              <Box as={ChevronDown} h={3.5} w={3.5} shrink={0} aria-hidden />
            </Box>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {others.map((e) => (
              <Box asChild key={e} textStyle="body">
                <DropdownMenuItem onSelect={() => onChange(e)}>
                  {ELEMENT_LABELS[e]}
                </DropdownMenuItem>
              </Box>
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
        <button
          key={f}
          type="button"
          role="radio"
          aria-checked={value === f}
          data-state={value === f ? "active" : "inactive"}
          onClick={() => onChange(f)}
          className={trigger(value === f)}
        >
          <Text minW={0} truncate>
            {FILTER_LABELS[f]}
          </Text>
        </button>
      ))}
    </div>
  );
}

/** その配置で譜面を開くボタン */
export function ChartButton({ onClick }: { onClick: () => void }) {
  return (
    <Box
      as="button"
      type="button"
      onClick={onClick}
      shrink={0}
      rounded="md"
      border
      borderColor="bpim-border"
      padX="sm"
      padY="xs"
      textStyle="bodyStrong"
      tone="muted"
      transition="colors"
      _hover={{ borderColor: "bpim-text", color: "bpim-text" }}
      _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
    >
      譜面
    </Box>
  );
}

export function PatternTableHeader({ focusLabel }: { focusLabel: string }) {
  const { t } = useTranslation();
  return (
    <Flex
      align="center"
      gap={2}
      padX="md"
      padY="sm"
      textStyle="caption"
      tone="muted"
      borderB
      borderColor="bpim-border"
      bg="bpim-surface-2"
    >
      <Text w={7} shrink={0} textAlign="right">
        #
      </Text>
      <Text w={14.5} shrink={0}>
        {t("songPattern.colPattern")}
      </Text>
      <Text w={13.5} shrink={0}>
        {t("songPattern.colType")}
      </Text>
      <Text flex={1} textAlign="right">
        {t("songPattern.colTopRatio")}（{focusLabel}）
      </Text>
      <Text w={22} shrink={0} textAlign="center">
        {t("songPattern.colVote")}
      </Text>
      <Text w={12} shrink={0} textAlign="center">
        譜面
      </Text>
    </Flex>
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
    <Flex direction="col" gap={2}>
      <Flex align="center" gap={2}>
        <Box asChild textStyle="lead" numeric h={8}>
          <Input
            value={value}
            onChange={(e) =>
              onChange(e.target.value.replace(/[^1-7]/g, "").slice(0, 7))
            }
            placeholder={t("songPattern.placeholder")}
            maxLength={7}
          />
        </Box>
        {isReady && <PatternBadgeLabel badge={badge} />}
        {onOpenChart && <ChartButton onClick={onOpenChart} />}
        {actions}
      </Flex>
      {isReady && (
        <Text as="p" textStyle="body" tone="muted">
          {result.topRatio !== null ? (
            <>
              {t("songPattern.resultTopRatio")}{" "}
              <Text textStyle="strong" numeric tone="default">
                {formatTopRatio(result.topRatio)}%
              </Text>
              　{t("songPattern.resultRank")}{" "}
              <Text textStyle="strong" numeric tone="default">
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
    </Flex>
  );
}
