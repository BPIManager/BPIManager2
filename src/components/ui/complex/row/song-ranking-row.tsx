import PlayerAvatar from "@/components/ui/complex/value/player-avatar";
import { cn } from "@/lib/utils";
import { clickableProps } from "@/utils/common/clickableProps";
import { formatRankingRate } from "@/utils/songs/rankingRate";
import type { SongRankingEntry } from "@/types/users/ranking";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface SongRankingRowProps {
  row: SongRankingEntry;
  selfExScore?: number | null;
  onNavigate: (userId: string) => void;
  /** 全難易度スコア(BPI未計算)の場合に渡す。渡された場合はBPIの代わりにnotes基準の%を表示する */
  notes?: number;
  /** 閲覧中のユーザー(ライバルページで開いた相手等)。該当行を強調する */
  highlightUserId?: string;
  labels: {
    privateUser: string;
    you: string;
    viewing: string;
    compareTarget: string;
    player?: string;
    difference?: string;
  };
}

export function SongRankingTableHeader({
  showDiff = false,
  rateLabel = "EX / BPI",
  playerLabel = "Player",
  differenceLabel = "Diff",
}: {
  showDiff?: boolean;
  rateLabel?: string;
  playerLabel?: string;
  differenceLabel?: string;
}) {
  return (
    <div
      className={cn(
        "grid items-center border-b border-bpim-border bg-bpim-surface-2 px-3 py-2",
        showDiff
          ? "grid-cols-[40px_1fr_auto_52px]"
          : "grid-cols-[40px_1fr_auto]",
      )}
    >
      <Text
        variant="muted-strong-small"
      >
        #
      </Text>
      <Text
        variant="muted-strong-small"
      >
        {playerLabel}
      </Text>
      <Text
        variant="muted-strong-small"
        align="right"
        marginEnd="md"
      >
        {rateLabel}
      </Text>
      {showDiff && (
        <Text
          variant="muted-strong-small"
          align="right"
        >
          {differenceLabel}
        </Text>
      )}
    </div>
  );
}

export function SongRankingRow({
  row,
  selfExScore,
  onNavigate,
  notes,
  highlightUserId,
  labels,
}: SongRankingRowProps) {
  const isPrivate = !row.userName || row.userName === "-";
  const isSelf = row.isSelf;
  const showDiff = selfExScore !== undefined;
  const diff = showDiff ? (row.exScore ?? 0) - (selfExScore ?? 0) : 0;
  const isClickable = !isSelf && !isPrivate && !row.isVirtual;
  const isHighlighted =
    !isSelf && !!highlightUserId && row.userId === highlightUserId;

  return (
    <div
      {...(isClickable && clickableProps(() => onNavigate(row.userId)))}
      className={cn(
        "grid h-full items-center border-b border-bpim-border px-3 transition-colors",
        showDiff
          ? "grid-cols-[40px_1fr_auto_52px]"
          : "grid-cols-[40px_1fr_auto]",
        isSelf
          ? "bg-bpim-primary-dim/30 hover:bg-bpim-primary-dim/40"
          : isPrivate
            ? "opacity-50"
            : row.isVirtual
              ? "bg-bpim-overlay/30"
              : isHighlighted
                ? "cursor-pointer bg-bpim-info/15 hover:bg-bpim-info/25"
                : "cursor-pointer hover:bg-bpim-overlay/50",
      )}
    >
      <Text
        variant="inherit"
        as="span"
        className={cn(
          "font-mono text-xs font-bold",
          row.rank <= 3 ? "text-yellow-500" : "text-bpim-muted",
        )}
      >
        {row.isVirtual ? "-" : `#${row.rank}`}
      </Text>

      <Inline gap="md" align="center" minWidth="0">
        <PlayerAvatar name={row.userName} image={row.profileImage} masked={isPrivate} size="xs" />
        <div className="min-w-0">
          <Text
            variant="inherit"
            as="p"
            className={cn(
              "truncate text-xs font-bold tracking-tight text-bpim-text",
            )}
          >
            {isPrivate ? labels.privateUser : row.userName}
          </Text>
          {row.tag ? (
            <Text
              style={{ color: row.tag.color }}
              variant="inherit"
              as="p"
              size="9px"
              weight="bold"
              leading="none"
            >
              {row.tag.label === row.userName
                ? labels.compareTarget
                : row.tag.label}
            </Text>
          ) : null}
          {isSelf && (
            <Text
              variant="inherit"
              as="p"
              size="9px"
              weight="bold"
              color="primary"
              leading="none"
            >
              {labels.you}
            </Text>
          )}
          {isHighlighted && !row.tag && (
            <Text
              variant="inherit"
              as="p"
              size="9px"
              weight="bold"
              color="info"
              leading="none"
            >
              {labels.viewing}
            </Text>
          )}
        </div>
      </Inline>

      <Stack marginRight="md" gap="micro" align="end">
        <Text variant="strong-small" family="mono">
          {row.exScore ?? 0}
        </Text>
        <Text variant="caption" family="mono">
          {formatRankingRate(row, notes)}
        </Text>
      </Stack>

      {showDiff && (
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "text-right font-mono text-xs font-bold",
            diff > 0
              ? "text-bpim-danger"
              : diff < 0
                ? "text-bpim-success"
                : "text-bpim-subtle",
          )}
        >
          {diff > 0 ? `+${diff}` : diff === 0 ? "-" : diff}
        </Text>
      )}
    </div>
  );
}
