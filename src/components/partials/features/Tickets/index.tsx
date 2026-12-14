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
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack gap="3xl">
      <Stack
        gap="lg"
        radius="card"
        border="default"
        surface="base"
        padding="2xl"
      >
        <Stack gap="xs">
          <Text as="p" variant="strong">
            {t("tickets.pasteCsv")}
          </Text>
          <Text as="p" variant="supporting">
            {t("tickets.pasteCsvDesc")}
          </Text>
        </Stack>
        <Textarea
          placeholder={t("tickets.placeholder")}
          className="font-mono text-xs resize-y min-h-28"
          value={csvInput}
          onChange={(e) => setCsvInput(e.target.value)}
        />
        <BookmarkletAccordion lastStep={<>{t("tickets.lastStep")}</>} />
        {error && (
          <Text as="p" variant="inherit" size="xs" color="red-400">
            {error}
          </Text>
        )}
        <Inline gap="lg" wrap align="center">
          <Inline gap="md" align="center">
            <Text variant="supporting" noShrink>
              {t("tickets.side")}
            </Text>
            <PlaySideToggle />
          </Inline>
          <Inline gap="md" align="center">
            <Text variant="supporting" noShrink>
              {t("tickets.focus")}
            </Text>
            <Select
              value={focus}
              onValueChange={(v) => handleFocusChange(v as TicketFocus)}
            >
              <SelectTrigger className="w-40 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto" className="text-xs">
                  {t("tickets.focusAuto")}
                </SelectItem>
                <SelectItem value="main" className="text-xs">
                  {t("tickets.focusMain")}
                </SelectItem>
                <SelectItem value="all" className="text-xs">
                  {t("tickets.focusAll")}
                </SelectItem>
              </SelectContent>
            </Select>
          </Inline>
          <Button
            onClick={handleSearch}
            disabled={isLoading || !csvInput.trim()}
          >
            {isLoading ? t("tickets.searching") : t("tickets.searchBtn")}
          </Button>
        </Inline>
      </Stack>

      {isLoading ? (
        <Stack gap="2xl">
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <TicketCardSkeleton key={i} />
          ))}
        </Stack>
      ) : orderedTicketIds.length > 0 ? (
        <Stack gap="2xl">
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
        </Stack>
      ) : null}

      <TicketFeatureDescription />
      <SongChartDrawer
        target={chart}
        open={isChartOpen}
        onOpenChange={setIsChartOpen}
      />
    </Stack>
  );
}

export default TicketsSection;
