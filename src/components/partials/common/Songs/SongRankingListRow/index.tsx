import { Lock } from "lucide-react";
import type { RowComponentProps } from "react-window";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { formatRankingRate } from "@/utils/songs/rankingRate";
import type { SongRankingEntry } from "@/types/users/ranking";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

export const RANKING_ROW_HEIGHT = 48;

export interface SongRankingRowProps {
  rankings: SongRankingEntry[];
  selfExScore?: number | null;
  onNavigate: (userId: string) => void;
  /** 全難易度スコア(BPI未計算)の場合に渡す。渡された場合はBPIの代わりにnotes基準の%を表示する */
  notes?: number;
  /** 閲覧中のユーザー(ライバルページで開いた相手等)。該当行を強調する */
  highlightUserId?: string;
}

export function SongRankingTableHeader({
  showDiff = false,
  rateLabel = "EX / BPI",
}: {
  showDiff?: boolean;
  rateLabel?: string;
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
        variant="inherit"
        size="10px"
        weight="bold"
        color="muted"
        tracking="wider"
        transform="uppercase"
      >
        #
      </Text>
      <Text
        variant="inherit"
        size="10px"
        weight="bold"
        color="muted"
        tracking="wider"
        transform="uppercase"
      >
        Player
      </Text>
      <Text
        variant="inherit"
        size="10px"
        weight="bold"
        color="muted"
        align="right"
        tracking="wider"
        transform="uppercase"
        marginEnd="md"
      >
        {rateLabel}
      </Text>
      {showDiff && (
        <Text
          variant="inherit"
          size="10px"
          weight="bold"
          color="muted"
          align="right"
          tracking="wider"
          transform="uppercase"
        >
          Diff
        </Text>
      )}
    </div>
  );
}

export function SongRankingListRow({
  index,
  style,
  rankings,
  selfExScore,
  onNavigate,
  notes,
  highlightUserId,
}: RowComponentProps<SongRankingRowProps>) {
  const { t } = useTranslation();
  const row = rankings[index];
  if (!row) return null;

  const isPrivate = !row.userName || row.userName === "-";
  const isSelf = row.isSelf;
  const showDiff = selfExScore !== undefined;
  const diff = showDiff ? (row.exScore ?? 0) - (selfExScore ?? 0) : 0;
  const isClickable = !isSelf && !isPrivate && !row.isVirtual;
  const isHighlighted =
    !isSelf && !!highlightUserId && row.userId === highlightUserId;

  return (
    <div
      style={style}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? () => onNavigate(row.userId) : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onNavigate(row.userId);
              }
            }
          : undefined
      }
      className={cn(
        "grid items-center border-b border-bpim-border px-3 transition-colors last:border-b-0",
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
        {isPrivate ? (
          <Inline
            height="6"
            width="6"
            gap="none"
            align="center"
            justify="center"
            noShrink
            radius="full"
            border="default"
            surface="subtle"
          >
            <Lock className="h-3 w-3 text-bpim-muted" />
          </Inline>
        ) : (
          <Avatar className="h-6 w-6 shrink-0 border border-bpim-border">
            <AvatarImage src={row.profileImage ?? ""} />
            <AvatarFallback className="text-[9px]">
              {row.userName?.slice(0, 2)}
            </AvatarFallback>
          </Avatar>
        )}
        <div className="min-w-0">
          <Text
            variant="inherit"
            as="p"
            className={cn(
              "truncate text-xs tracking-tight text-bpim-text",
              isSelf ? "font-bold" : "font-bold",
            )}
          >
            {isPrivate ? t("common.privateUser") : row.userName}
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
                ? t("songDetail.compareTarget")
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
              {t("common.you")}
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
              {t("songDetail.rivals.viewing")}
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
