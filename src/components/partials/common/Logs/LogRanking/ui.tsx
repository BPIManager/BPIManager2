import { Fragment } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import RankItem from "./item";
import SongDetailView from "@/components/partials/modal/SongDetail";
import OvertakeRankItem from "../LogOvertaken/item";
import VersionOvertakeRankItem from "../LogVersionOvertaken/item";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import type { SongWithScore } from "@/types/songs/score";
import type { CardFigureProps } from "@/components/ui/complex/data/card-figure/card-figure";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import DashCard, {
  type CardHue,
} from "@/components/ui/complex/layout/dash-card/dash-card";
import type { ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

interface FilterSelect {
  value: string;
  onChange: (v: string) => void;
  allCount: number;
  options: FilterOption[];
}

interface DetailModalProps {
  song: SongWithScore | null;
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  version?: string;
  onSaved?: () => void;
}

interface LogRankViewProps {
  /** 大きな数字。BPI と伸び幅は 1 位の行が兼ねるので渡さない */
  figure?: CardFigureProps;
  type: "growth" | "top" | "overtake" | "versionOvertake";
  isSharing?: boolean;
  config: { title: ReactNode; help?: ReactNode; hue: CardHue };
  hideNew: { visible: boolean; value: boolean; onChange: (v: boolean) => void };
  newOnly: { visible: boolean; value: boolean; onChange: (v: boolean) => void };
  rivalFilter?: FilterSelect;
  versionFilter?: FilterSelect;
  visibleSongs: BatchDetailItem[];
  onItemClick: (item: BatchDetailItem) => void;
  pagination: {
    hasMore: boolean;
    remainingCount: number;
    onLoadMore: () => void;
  };
  detailModal: DetailModalProps;
}

const FilterSelectField = ({ filter }: { filter: FilterSelect }) => {
  const { t, tFormat } = useTranslation();
  return (
    <Select
      value={filter.value}
      onValueChange={(v) => filter.onChange(v === "all" ? "" : v)}
    >
      <Box asChild h={8} w="full" textStyle="body" tone="default">
        <SelectTrigger>
          <SelectValue placeholder={t("logs.rank.all")} />
        </SelectTrigger>
      </Box>
      <Box asChild tone="default">
        <SelectContent>
          <Box asChild textStyle="body">
            <SelectItem value="all">
              {t("logs.rank.all")}
              {tFormat("logs.rank.countSuffix", { count: filter.allCount })}
            </SelectItem>
          </Box>
          {filter.options.map((o) => (
            <Box asChild key={o.value} textStyle="body">
              <SelectItem value={o.value}>
                {o.label}
                {tFormat("logs.rank.countSuffix", { count: o.count })}
              </SelectItem>
            </Box>
          ))}
        </SelectContent>
      </Box>
    </Select>
  );
};

const LogRankView = ({
  type,
  isSharing,
  config,
  figure,
  hideNew,
  newOnly,
  rivalFilter,
  versionFilter,
  visibleSongs,
  onItemClick,
  pagination,
  detailModal,
}: LogRankViewProps) => {
  const { t, tFormat } = useTranslation();

  return (
    <DashCard hue={config.hue} padding="none">
      <Flex direction="col" gap={3} pad="lg">
        <CardLead
          title={config.title}
          help={config.help}
          description={
            type === "growth" ? t("logs.rank.growth.scale") : undefined
          }
          figure={figure}
          actions={
            <>
              {hideNew.visible && (
                <Flex align="center" gap={2}>
                  <Text textStyle="label" tone="muted">
                    {t("logs.rank.hideNew")}
                  </Text>
                  <Switch
                    checked={hideNew.value}
                    onCheckedChange={hideNew.onChange}
                  />
                </Flex>
              )}

              {newOnly.visible && (
                <Flex align="center" gap={2}>
                  <Text textStyle="label" tone="muted">
                    {t("logs.rank.versionOvertake.newOnly")}
                  </Text>
                  <Switch
                    checked={newOnly.value}
                    onCheckedChange={newOnly.onChange}
                  />
                </Flex>
              )}
            </>
          }
        />

        {rivalFilter && rivalFilter.options.length > 0 && (
          <FilterSelectField filter={rivalFilter} />
        )}

        {versionFilter && versionFilter.options.length > 0 && (
          <FilterSelectField filter={versionFilter} />
        )}
      </Flex>
      <Surface
        display="flex"
        variant="ghost"
        shape="square"
        rule="top"
        direction="col"
        overflow="hidden"
      >
        {visibleSongs.length === 0 ? (
          <Surface
            display="flex"
            variant="tint"
            padding="xl"
            align="center"
            justify="center"
          >
            <Text textStyle="body" tone="muted">
              {t("logs.rank.empty")}
            </Text>
          </Surface>
        ) : (
          visibleSongs.map((item, index) => (
            <Fragment key={item.songId}>
              {type === "overtake" ? (
                <OvertakeRankItem
                  isSharing={isSharing}
                  item={item}
                  onClick={() => onItemClick(item)}
                />
              ) : type === "versionOvertake" ? (
                <VersionOvertakeRankItem
                  item={item}
                  isSharing={isSharing}
                  onClick={() => onItemClick(item)}
                />
              ) : (
                <RankItem
                  isSharing={isSharing}
                  item={item}
                  rank={index + 1}
                  type={type}
                  onClick={() => onItemClick(item)}
                />
              )}
            </Fragment>
          ))
        )}
      </Surface>

      {pagination.hasMore && (
        <Flex justify="center" pad="sm">
          <Box asChild tone="muted">
            <Button variant="ghost" size="sm" onClick={pagination.onLoadMore}>
              {tFormat("logs.rank.loadMore", {
                count: pagination.remainingCount,
              })}
            </Button>
          </Box>
        </Flex>
      )}

      {detailModal.song && (
        <SongDetailView
          song={detailModal.song}
          isOpen={detailModal.isOpen}
          onClose={detailModal.onClose}
          userId={detailModal.userId}
          version={detailModal.version}
          songDomain="bpi"
          onSaved={detailModal.onSaved}
        />
      )}
    </DashCard>
  );
};

export default LogRankView;
