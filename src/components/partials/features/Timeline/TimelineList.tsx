"use client";

import { useTimeline } from "@/hooks/social/useTimeline";
import TimelineItem from "./Card/ui";
import { FilterParamsFrontend } from "@/types/songs/score";
import TimelineHeader from "./header";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";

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
    <Flex
      w="full"
      direction="col"
      gap={0}
      overflow="hidden"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg/30"
      transition="all"
      duration={300}
      shadow="xl"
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
    </Flex>
  );
};

export default TimelineList;
