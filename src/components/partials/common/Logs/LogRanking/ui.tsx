import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
  type: "growth" | "top" | "overtake" | "versionOvertake";
  isSharing?: boolean;
  config: { title: ReactNode; icon: LucideIcon; accentColor: string };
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
      <Box
        asChild
        h={8}
        w="full"
        fontSize="xs"
        bg="bpim-surface-2"
        borderColor="bpim-border"
        color="bpim-text"
      >
        <SelectTrigger>
          <SelectValue placeholder={t("logs.rank.all")} />
        </SelectTrigger>
      </Box>
      <Box
        asChild
        bg="bpim-surface-2"
        borderColor="bpim-border"
        color="bpim-text"
      >
        <SelectContent>
          <Box asChild fontSize="xs">
            <SelectItem value="all">
              {t("logs.rank.all")}
              {tFormat("logs.rank.countSuffix", { count: filter.allCount })}
            </SelectItem>
          </Box>
          {filter.options.map((o) => (
            <Box asChild key={o.value} fontSize="xs">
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
  const Icon = config.icon;

  return (
    <Flex w="full" direction="col" gap={4}>
      <Flex align="center" justify="between">
        <Flex align="center" gap={2}>
          <Box asChild h={4} w={4}>
            <Icon className={config.accentColor} />
          </Box>
          <Box fontSize="sm" fontWeight="bold" color="bpim-text">
            {config.title}
          </Box>
        </Flex>

        {hideNew.visible && (
          <Flex align="center" gap={2}>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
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
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              {t("logs.rank.versionOvertake.newOnly")}
            </Text>
            <Switch
              checked={newOnly.value}
              onCheckedChange={newOnly.onChange}
            />
          </Flex>
        )}
      </Flex>

      {rivalFilter && rivalFilter.options.length > 0 && (
        <FilterSelectField filter={rivalFilter} />
      )}

      {versionFilter && versionFilter.options.length > 0 && (
        <FilterSelectField filter={versionFilter} />
      )}

      <Flex
        direction="col"
        overflow="hidden"
        rounded="xl"
        border
        borderColor="bpim-border"
        bg="bpim-bg"
      >
        {visibleSongs.length === 0 ? (
          <Flex align="center" justify="center" p={8} bg="bpim-surface-2/60">
            <Text fontSize="xs" color="bpim-muted">
              {t("logs.rank.empty")}
            </Text>
          </Flex>
        ) : (
          visibleSongs.map((item, index) => (
            <div key={item.songId}>
              {type === "overtake" ? (
                <OvertakeRankItem
                  item={item}
                  onClick={() => onItemClick(item)}
                />
              ) : type === "versionOvertake" ? (
                <VersionOvertakeRankItem
                  item={item}
                  showAllDiffs={!newOnly.value}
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
              {index !== visibleSongs.length - 1 && (
                <Box asChild bg="bpim-bg">
                  <Separator />
                </Box>
              )}
            </div>
          ))
        )}
      </Flex>

      {pagination.hasMore && (
        <Box
          asChild
          color="bpim-muted"
          _hover={{ bg: "bpim-overlay/50", color: "bpim-text" }}
        >
          <Button variant="ghost" size="sm" onClick={pagination.onLoadMore}>
            {tFormat("logs.rank.loadMore", {
              count: pagination.remainingCount,
            })}
          </Button>
        </Box>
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
    </Flex>
  );
};

export default LogRankView;
