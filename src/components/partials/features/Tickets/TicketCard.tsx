import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SongCard from "@/components/partials/features/Tickets/SongCard";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TicketCardState } from "@/hooks/tickets/useTicketSearch";
import type { ChartTarget } from "@/types/songs/chartTarget";
import type { TicketSongResult, TicketSortKey } from "@/types/tickets";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

function sortItems(
  items: TicketSongResult[],
  sortKey: TicketSortKey,
): TicketSongResult[] {
  return [...items].sort((a, b) => {
    if (sortKey === "topRatio") return a.topRatio - b.topRatio || b.z - a.z;
    if (sortKey === "bpiGap") {
      const ag = a.bpiGap ?? -Infinity;
      const bg = b.bpiGap ?? -Infinity;
      return bg - ag;
    }
    if (sortKey === "bpi") {
      const ab = a.bpi ?? -Infinity;
      const bb = b.bpi ?? -Infinity;
      return bb - ab;
    }
    return 0;
  });
}

interface TicketCardProps {
  state: TicketCardState;
  onLoadMore: (ticketId: string) => void;
  onSortChange: (ticketId: string, sortKey: TicketSortKey) => void;
  onOpenChart: (target: ChartTarget) => void;
}

function TicketCard({
  state,
  onLoadMore,
  onSortChange,
  onOpenChart,
}: TicketCardProps) {
  const { t } = useTranslation();
  const { result, sortKey, isLoadingMore, allItems, hasMore } = state;
  const sorted = sortItems(allItems, sortKey);

  const SORT_OPTIONS: { value: TicketSortKey; label: string }[] = [
    { value: "topRatio", label: t("tickets.sortTopRatio") },
    { value: "bpiGap", label: t("tickets.sortBpiGap") },
    { value: "bpi", label: t("tickets.sortBpi") },
  ];

  const today = new Date();
  const expiry = new Date(result.expiresAt.replace(/\//g, "-"));
  const daysLeft = Math.ceil(
    (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  return (
    <Stack
      gap="xl"
      radius="card"
      border="default"
      surface="background"
      padding="2xl"
    >
      <Inline gap="lg" wrap align="center" justify="between">
        <Stack gap="xs">
          <Inline gap="md" wrap align="center">
            <Text variant="strong" family="mono">
              #{result.ticketId}
            </Text>
            <Text variant="supporting">{result.side}</Text>
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${daysLeft <= 7 ? "border-red-500/50 text-red-400" : "border-bpim-border text-bpim-muted"}`}
            >
              {result.expiresAt} {t("tickets.expiresUntil")}
              {daysLeft > 0 &&
                daysLeft <= 30 &&
                ` (${t("tickets.daysLeftPre")}${daysLeft}${t("tickets.daysLeftSuf")})`}
            </Badge>
          </Inline>
          {result.totalBpi != null && (
            <Text variant="supporting">
              {t("tickets.currentTotalBpi")}{" "}
              <Text variant="inherit" weight="bold" color="text" family="mono">
                {result.totalBpi.toFixed(2)}
              </Text>
            </Text>
          )}
        </Stack>

        <Select
          value={sortKey}
          onValueChange={(v) =>
            onSortChange(result.ticketId, v as TicketSortKey)
          }
        >
          <SelectTrigger className="w-44 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value} className="text-xs">
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Inline>

      {sorted.length === 0 ? (
        <Text paddingY="3xl" as="p" variant="muted" align="center">
          {t("tickets.noSongData")}
        </Text>
      ) : (
        <Grid gap="lg" columns={1} smColumns={2} xlColumns={3}>
          {sorted.map((song) => (
            <SongCard
              key={song.songId}
              song={song}
              totalBpi={result.totalBpi}
              votePattern={result.pattern}
              onOpenChart={
                song.textage
                  ? () =>
                      onOpenChart({
                        songId: song.songId,
                        title: song.title,
                        difficulty: song.difficulty,
                        textage: song.textage!,
                        element: song.focusElement ?? undefined,
                        ticket: result.ticketId,
                      })
                  : undefined
              }
            />
          ))}
        </Grid>
      )}

      {hasMore && (
        <Button
          variant="outline"
          size="sm"
          self="center"
          disabled={isLoadingMore}
          onClick={() => onLoadMore(result.ticketId)}
        >
          {isLoadingMore ? t("tickets.loadingMore") : t("tickets.loadMore")}
        </Button>
      )}
    </Stack>
  );
}

export default TicketCard;
