"use client";

import { useTimeline } from "@/hooks/social/useTimeline";
import TimelineItem from "./Card/ui";
import { FilterParamsFrontend } from "@/types/songs/score";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { useTranslation } from "@/hooks/common/useTranslation";

interface TimelineListProps {
  mode: "all" | "played" | "overtaken";
  params: FilterParamsFrontend;
  version: string;
  listId?: number | null;
}

const TimelineList = ({ mode, params, version, listId }: TimelineListProps) => {
  const { t } = useTranslation();
  const res = useTimeline(mode, params, version, listId);

  return (
    <InfiniteScrollContainer
      items={res.timeline}
      setSize={res.setSize}
      isLoadingMore={res.isLoadingMore}
      isReachingEnd={res.isReachingEnd}
      emptyMessage={t("timeline.empty")}
      spaced
      renderItem={(entry) => <TimelineItem key={entry.logId} entry={entry} />}
      maxH="full"
    />
  );
};

export default TimelineList;
