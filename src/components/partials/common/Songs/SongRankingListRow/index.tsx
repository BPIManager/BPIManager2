import { Lock } from "lucide-react";
import type { RowComponentProps } from "react-window";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatRankingRate } from "@/utils/songs/rankingRate";
import type { SongRankingEntry } from "@/types/users/ranking";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Grid
      align="center"
      borderB
      borderColor="bpim-border"
      bg="bpim-surface-2"
      px={3}
      py={2}
      cols={showDiff ? "[40px_1fr_auto_52px]" : "[40px_1fr_auto]"}
    >
      <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
        #
      </Text>
      <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
        Player
      </Text>
      <Text
        mr={2}
        textAlign="right"
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        {rateLabel}
      </Text>
      {showDiff && (
        <Text
          textAlign="right"
          fontSize="2xs"
          fontWeight="bold"
          color="bpim-muted"
        >
          Diff
        </Text>
      )}
    </Grid>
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
    <Grid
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
      align="center"
      borderB
      borderColor="bpim-border"
      px={3}
      transition="colors"
      cols={showDiff ? "[40px_1fr_auto_52px]" : "[40px_1fr_auto]"}
      bg={
        isSelf
          ? "bpim-primary-dim/30"
          : isPrivate
            ? undefined
            : row.isVirtual
              ? "bpim-overlay/30"
              : isHighlighted
                ? "bpim-info/15"
                : undefined
      }
      opacity={
        isSelf
          ? undefined
          : isPrivate
            ? 50
            : row.isVirtual
              ? undefined
              : isHighlighted
                ? undefined
                : undefined
      }
      cursor={
        isSelf
          ? undefined
          : isPrivate
            ? undefined
            : row.isVirtual
              ? undefined
              : isHighlighted
                ? "pointer"
                : "pointer"
      }
      _last={{ borderB: 0 }}
      _hover={{
        bg: isSelf
          ? "bpim-primary-dim/40"
          : isPrivate
            ? undefined
            : row.isVirtual
              ? undefined
              : isHighlighted
                ? "bpim-info/25"
                : "bpim-overlay/50",
      }}
    >
      <Text
        fontFamily="mono"
        fontSize="xs"
        fontWeight="bold"
        color={row.rank <= 3 ? "yellow-500" : "bpim-muted"}
      >
        {row.isVirtual ? "-" : `#${row.rank}`}
      </Text>

      <Flex minW={0} align="center" gap={2}>
        {isPrivate ? (
          <Flex
            h={6}
            w={6}
            shrink={0}
            align="center"
            justify="center"
            rounded="full"
            border
            borderColor="bpim-border"
            bg="bpim-surface-2/60"
          >
            <Box as={Lock} h={3} w={3} color="bpim-muted" />
          </Flex>
        ) : (
          <Box asChild h={6} w={6} shrink={0} border borderColor="bpim-border">
            <Avatar>
              <AvatarImage src={row.profileImage ?? ""} />
              <Box asChild fontSize="2xs">
                <AvatarFallback>{row.userName?.slice(0, 2)}</AvatarFallback>
              </Box>
            </Avatar>
          </Box>
        )}
        <Box minW={0}>
          <Text
            as="p"
            truncate
            fontSize="xs"
            color="bpim-text"
            fontWeight="bold"
          >
            {isPrivate ? t("common.privateUser") : row.userName}
          </Text>
          {row.tag ? (
            <Text
              as="p"
              fontSize="2xs"
              fontWeight="bold"
              leading="none"
              style={{ color: row.tag.color }}
            >
              {row.tag.label === row.userName
                ? t("songDetail.compareTarget")
                : row.tag.label}
            </Text>
          ) : null}
          {isSelf && (
            <Text
              as="p"
              fontSize="2xs"
              fontWeight="bold"
              leading="none"
              color="bpim-primary"
            >
              {t("common.you")}
            </Text>
          )}
          {isHighlighted && !row.tag && (
            <Text
              as="p"
              fontSize="2xs"
              fontWeight="bold"
              leading="none"
              color="bpim-info"
            >
              {t("songDetail.rivals.viewing")}
            </Text>
          )}
        </Box>
      </Flex>

      <Flex mr={2} direction="col" align="end" gap={0.5}>
        <Text
          fontFamily="mono"
          fontSize="xs"
          fontWeight="bold"
          color="bpim-text"
        >
          {row.exScore ?? 0}
        </Text>
        <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
          {formatRankingRate(row, notes)}
        </Text>
      </Flex>

      {showDiff && (
        <Text
          textAlign="right"
          fontFamily="mono"
          fontSize="xs"
          fontWeight="bold"
          color={
            diff > 0 ? "bpim-danger" : diff < 0 ? "bpim-success" : "bpim-subtle"
          }
        >
          {diff > 0 ? `+${diff}` : diff === 0 ? "-" : diff}
        </Text>
      )}
    </Grid>
  );
}
