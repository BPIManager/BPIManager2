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
import DashCard from "@/components/ui/complex/dash-card";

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
    <div className="flex flex-col gap-6">
      <DashCard className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-bold text-bpim-text">{t("tickets.pasteCsv")}</p>
          <p className="text-xs text-bpim-muted">
            {t("tickets.pasteCsvDesc")}
          </p>
        </div>
        <Textarea
          placeholder={t("tickets.placeholder")}
          className="font-mono text-xs resize-y min-h-28"
          value={csvInput}
          onChange={(e) => setCsvInput(e.target.value)}
        />
        <BookmarkletAccordion
          lastStep={<>{t("tickets.lastStep")}</>}
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs text-bpim-muted shrink-0">{t("tickets.side")}</span>
            <PlaySideToggle />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-bpim-muted shrink-0">{t("tickets.focus")}</span>
            <Select
              value={focus}
              onValueChange={(v) => handleFocusChange(v as TicketFocus)}
            >
              <SelectTrigger className="w-40 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto" className="text-xs">{t("tickets.focusAuto")}</SelectItem>
                <SelectItem value="main" className="text-xs">{t("tickets.focusMain")}</SelectItem>
                <SelectItem value="all" className="text-xs">{t("tickets.focusAll")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSearch} disabled={isLoading || !csvInput.trim()}>
            {isLoading ? t("tickets.searching") : t("tickets.searchBtn")}
          </Button>
        </div>
      </DashCard>

      {isLoading ? (
        <div className="flex flex-col gap-5">
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <TicketCardSkeleton key={i} />
          ))}
        </div>
      ) : orderedTicketIds.length > 0 ? (
        <div className="flex flex-col gap-5">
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
        </div>
      ) : null}

      <TicketFeatureDescription />
      <SongChartDrawer target={chart} open={isChartOpen} onOpenChange={setIsChartOpen} />
    </div>
  );
}

export default TicketsSection;
