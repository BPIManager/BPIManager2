"use client";

import { useTimeline } from "@/hooks/social/useTimeline";
import TimelineItem from "./Card/ui";
import { FilterParamsFrontend } from "@/types/songs/score";
import TimelineHeader from "./header";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
    <Surface
      display="flex"
      variant="floating"
      w="full"
      direction="col"
      gap={0}
      overflow="hidden"
    >
      <InfiniteScrollContainer
        items={res.timeline}
        setSize={res.setSize}
        isLoadingMore={res.isLoadingMore}
        isReachingEnd={res.isReachingEnd}
        header={<TimelineHeader />}
        emptyMessage={t("timeline.empty")}
        renderItem={(entry) => <TimelineItem key={entry.logId} entry={entry} />}
        maxH="full"
      />
    </Surface>
  );
};

export default TimelineList;
