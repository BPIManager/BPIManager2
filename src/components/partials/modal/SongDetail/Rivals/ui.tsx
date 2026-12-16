import type { Ref } from "react";
import { List, type ListImperativeAPI } from "react-window";
import {
  RANKING_ROW_HEIGHT,
  SongRankingListRow,
  SongRankingTableHeader,
} from "@/components/partials/common/Songs/SongRankingListRow";
import type { SongRankingEntry } from "@/types/users/ranking";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface RankingListProps {
  rankings: SongRankingEntry[];
  listRef: Ref<ListImperativeAPI>;
  onNavigate: (userId: string) => void;
  highlightUserId?: string;
  /** 全難易度スコア(BPI未計算)の場合に渡す。BPIの代わりにnotes基準の%を表示する */
  notes?: number;
}

export const RankingList = ({
  rankings,
  listRef,
  onNavigate,
  highlightUserId,
  notes,
}: RankingListProps) => {
  const selfExScore = rankings.find((r) => r.isSelf)?.exScore ?? undefined;
  return (
    <Surface variant="outline" w="full" overflow="hidden">
      <SongRankingTableHeader
        showDiff={selfExScore !== undefined}
        rateLabel={notes != null ? "EX / %" : "EX / BPI"}
      />
      <Box asChild overscroll="contain">
        <List
          listRef={listRef}
          rowCount={rankings.length}
          rowHeight={RANKING_ROW_HEIGHT}
          rowComponent={SongRankingListRow}
          rowProps={{
            rankings,
            selfExScore,
            onNavigate,
            notes,
            highlightUserId,
          }}
          style={{ height: "40svh" }}
        />
      </Box>
    </Surface>
  );
};

interface GlobalRankingViewProps extends RankingListProps {
  totalCount: number;
  displayRank: number;
  highlightedName?: string;
}

export const GlobalRankingView = ({
  totalCount,
  displayRank,
  highlightedName,
  ...listProps
}: GlobalRankingViewProps) => {
  const { t, tFormat } = useTranslation();
  return (
    <Flex direction="col" gap={4}>
      {displayRank > 0 && (
        <Surface padding="lg">
          <Flex align="center" justify="between">
            <div>
              <Text as="p" tone="muted">
                {t("ranking.selfRank.outOf")}
                {totalCount}
                {t("ranking.selfRank.people")}
              </Text>
            </div>
            <Box textAlign="right">
              <Text textStyle="body" tone="muted">
                {highlightedName != null
                  ? tFormat("ranking.selfRank.userLabel", {
                      name: highlightedName,
                    })
                  : t("ranking.selfRank.label")}
              </Text>
              <Box textStyle="display" numeric tone="default">
                <Text tone="primary">{displayRank}</Text>
                <Text ml={0.5} textStyle="lead">
                  {t("ranking.selfRank.suffix")}
                </Text>
              </Box>
            </Box>
          </Flex>
        </Surface>
      )}
      <RankingList {...listProps} />
    </Flex>
  );
};
