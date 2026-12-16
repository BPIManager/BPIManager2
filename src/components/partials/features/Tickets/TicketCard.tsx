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
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex asChild direction="col" gap={4}>
      <DashCard>
        <Flex align="center" justify="between" wrap="wrap" gap={3}>
          <Flex direction="col" gap={1}>
            <Flex align="center" gap={2} wrap="wrap">
              <Text
                fontFamily="mono"
                fontSize="sm"
                fontWeight="bold"
                color="bpim-text"
              >
                #{result.ticketId}
              </Text>
              <Text fontSize="xs" color="bpim-muted">
                {result.side}
              </Text>
              <Box
                asChild
                fontSize="2xs"
                px={1.5}
                py={0}
                borderColor={daysLeft <= 7 ? "red-500/50" : "bpim-border"}
                color={daysLeft <= 7 ? "red-400" : "bpim-muted"}
              >
                <Badge variant="outline">
                  {result.expiresAt} {t("tickets.expiresUntil")}
                  {daysLeft > 0 &&
                    daysLeft <= 30 &&
                    ` (${t("tickets.daysLeftPre")}${daysLeft}${t("tickets.daysLeftSuf")})`}
                </Badge>
              </Box>
            </Flex>
            {result.totalBpi != null && (
              <Text fontSize="xs" color="bpim-muted">
                {t("tickets.currentTotalBpi")}{" "}
                <Text fontFamily="mono" fontWeight="bold" color="bpim-text">
                  {result.totalBpi.toFixed(2)}
                </Text>
              </Text>
            )}
          </Flex>

          <Select
            value={sortKey}
            onValueChange={(v) =>
              onSortChange(result.ticketId, v as TicketSortKey)
            }
          >
            <Box asChild w={44} h={8} fontSize="xs">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
            </Box>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <Box asChild key={o.value} fontSize="xs">
                  <SelectItem value={o.value}>{o.label}</SelectItem>
                </Box>
              ))}
            </SelectContent>
          </Select>
        </Flex>

        {sorted.length === 0 ? (
          <Text
            as="p"
            fontSize="sm"
            color="bpim-muted"
            textAlign="center"
            py={6}
          >
            {t("tickets.noSongData")}
          </Text>
        ) : (
          <Grid cols={{ base: 1, sm: 2, xl: 3 }} gap={3}>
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
          <Box asChild self="center">
            <Button
              variant="outline"
              size="sm"
              disabled={isLoadingMore}
              onClick={() => onLoadMore(result.ticketId)}
            >
              {isLoadingMore ? t("tickets.loadingMore") : t("tickets.loadMore")}
            </Button>
          </Box>
        )}
      </DashCard>
    </Flex>
  );
}

export default TicketCard;
