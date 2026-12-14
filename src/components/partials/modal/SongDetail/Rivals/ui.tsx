import type { Ref } from "react";
import { List, type ListImperativeAPI } from "react-window";
import {
  RANKING_ROW_HEIGHT,
  SongRankingListRow,
  SongRankingTableHeader,
} from "@/components/partials/common/Songs/SongRankingListRow";
import type { SongRankingEntry } from "@/types/users/ranking";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <div className="w-full overflow-hidden rounded-md border border-bpim-border">
      <SongRankingTableHeader
        showDiff={selfExScore !== undefined}
        rateLabel={notes != null ? "EX / %" : "EX / BPI"}
      />
      <List
        listRef={listRef}
        rowCount={rankings.length}
        rowHeight={RANKING_ROW_HEIGHT}
        rowComponent={SongRankingListRow}
        rowProps={{ rankings, selfExScore, onNavigate, notes, highlightUserId }}
        style={{ height: "40svh" }}
        className="overscroll-contain custom-scrollbar"
      />
    </div>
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
    <Stack gap="xl">
      {displayRank > 0 && (
        <div className="rounded-xl border border-bpim-muted/20 bg-bpim-overlay/40 p-4 shadow-sm">
          <Inline gap="none" align="center" justify="between">
            <div>
              <Text as="p" variant="inherit" size="base" color="muted">
                {t("ranking.selfRank.outOf")}
                {totalCount}
                {t("ranking.selfRank.people")}
              </Text>
            </div>
            <Text as="div" variant="inherit" align="right">
              <Text variant="supporting">
                {highlightedName != null
                  ? tFormat("ranking.selfRank.userLabel", {
                      name: highlightedName,
                    })
                  : t("ranking.selfRank.label")}
              </Text>
              <Text
                as="div"
                variant="inherit"
                family="mono"
                size="xl"
                weight="bold"
                color="text"
              >
                <Text variant="inherit" color="primary">
                  {displayRank}
                </Text>
                <Text variant="inherit" size="sm" marginStart="micro">
                  {t("ranking.selfRank.suffix")}
                </Text>
              </Text>
            </Text>
          </Inline>
        </div>
      )}
      <RankingList {...listProps} />
    </Stack>
  );
};
