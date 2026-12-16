"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import BookmarkletAccordion from "@/components/partials/common/Bookmarklet";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import SongChartDrawer from "@/components/partials/common/Songs/SongChartDrawer";
import TicketCard from "@/components/partials/features/Tickets/TicketCard";
import { TicketCardSkeleton } from "@/components/partials/features/Tickets/TicketSkeleton";
import TicketFeatureDescription from "@/components/partials/features/Tickets/FeatureDescription";
import { useTicketSearch } from "@/hooks/tickets/useTicketSearch";
import type { ChartTarget } from "@/types/songs/chartTarget";
import type { TicketFocus } from "@/types/tickets";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

function TicketsSection() {
  const { t } = useTranslation();
  // 閉じる動きの間も中身を残すため、開いているかは別に持つ
  const [chart, setChart] = useState<ChartTarget | null>(null);
  const [isChartOpen, setIsChartOpen] = useState(false);
  const {
    csvInput,
    setCsvInput,
    focus,
    handleFocusChange,
    isLoading,
    error,
    cardStates,
    orderedTicketIds,
    handleSearch,
    handleLoadMore,
    handleSortChange,
  } = useTicketSearch();

  const skeletonCount = Math.max(orderedTicketIds.length, 1);

  return (
    <Flex direction="col" gap={6}>
      <Flex asChild direction="col" gap={3}>
        <DashCard>
          <Flex direction="col" gap={1}>
            <Text as="p" fontSize="sm" fontWeight="bold" color="bpim-text">
              {t("tickets.pasteCsv")}
            </Text>
            <Text as="p" fontSize="xs" color="bpim-muted">
              {t("tickets.pasteCsvDesc")}
            </Text>
          </Flex>
          <Box asChild fontFamily="mono" fontSize="xs" resize="y" minH={28}>
            <Textarea
              placeholder={t("tickets.placeholder")}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
            />
          </Box>
          <BookmarkletAccordion lastStep={<>{t("tickets.lastStep")}</>} />
          {error && (
            <Text as="p" fontSize="xs" color="red-400">
              {error}
            </Text>
          )}
          <Flex align="center" gap={3} wrap="wrap">
            <Flex align="center" gap={2}>
              <Text fontSize="xs" color="bpim-muted" shrink={0}>
                {t("tickets.side")}
              </Text>
              <PlaySideToggle />
            </Flex>
            <Flex align="center" gap={2}>
              <Text fontSize="xs" color="bpim-muted" shrink={0}>
                {t("tickets.focus")}
              </Text>
              <Select
                value={focus}
                onValueChange={(v) => handleFocusChange(v as TicketFocus)}
              >
                <Box asChild w={40} h={8} fontSize="xs">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </Box>
                <SelectContent>
                  <Box asChild fontSize="xs">
                    <SelectItem value="auto">
                      {t("tickets.focusAuto")}
                    </SelectItem>
                  </Box>
                  <Box asChild fontSize="xs">
                    <SelectItem value="main">
                      {t("tickets.focusMain")}
                    </SelectItem>
                  </Box>
                  <Box asChild fontSize="xs">
                    <SelectItem value="all">{t("tickets.focusAll")}</SelectItem>
                  </Box>
                </SelectContent>
              </Select>
            </Flex>
            <Button
              onClick={handleSearch}
              disabled={isLoading || !csvInput.trim()}
            >
              {isLoading ? t("tickets.searching") : t("tickets.searchBtn")}
            </Button>
          </Flex>
        </DashCard>
      </Flex>

      {isLoading ? (
        <Flex direction="col" gap={5}>
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <TicketCardSkeleton key={i} />
          ))}
        </Flex>
      ) : orderedTicketIds.length > 0 ? (
        <Flex direction="col" gap={5}>
          {orderedTicketIds.map((ticketId) => {
            const state = cardStates.get(ticketId);
            if (!state) return null;
            return (
              <TicketCard
                key={`${ticketId}-${state.result.side}-${state.result.focus}`}
                state={state}
                onLoadMore={handleLoadMore}
                onSortChange={handleSortChange}
                onOpenChart={(target) => {
                  setChart(target);
                  setIsChartOpen(true);
                }}
              />
            );
          })}
        </Flex>
      ) : null}

      <TicketFeatureDescription />
      <SongChartDrawer
        target={chart}
        open={isChartOpen}
        onOpenChange={setIsChartOpen}
      />
    </Flex>
  );
}

export default TicketsSection;
