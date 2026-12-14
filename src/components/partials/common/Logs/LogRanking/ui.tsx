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
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
      <SelectTrigger className="h-8 w-full text-xs bg-bpim-surface-2 border-bpim-border text-bpim-text">
        <SelectValue placeholder={t("logs.rank.all")} />
      </SelectTrigger>
      <SelectContent className="bg-bpim-surface-2 border-bpim-border text-bpim-text">
        <SelectItem value="all" className="text-xs">
          {t("logs.rank.all")}
          {tFormat("logs.rank.countSuffix", { count: filter.allCount })}
        </SelectItem>
        {filter.options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="text-xs">
            {o.label}
            {tFormat("logs.rank.countSuffix", { count: o.count })}
          </SelectItem>
        ))}
      </SelectContent>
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
    <Stack gap="xl" fullWidth marginTop="xl">
      <Inline gap="none" align="center" justify="between">
        <Inline gap="md" align="center">
          <Icon className={cn("h-4 w-4", config.accentColor)} />
          <Text
            as="div"
            variant="inherit"
            size="sm"
            weight="bold"
            tracking="widest"
            color="text"
            transform="uppercase"
          >
            {config.title}
          </Text>
        </Inline>

        {hideNew.visible && (
          <Inline gap="md" align="center">
            <Text variant="inherit" size="10px" weight="bold" color="muted">
              {t("logs.rank.hideNew")}
            </Text>
            <Switch
              checked={hideNew.value}
              onCheckedChange={hideNew.onChange}
            />
          </Inline>
        )}

        {newOnly.visible && (
          <Inline gap="md" align="center">
            <Text variant="inherit" size="10px" weight="bold" color="muted">
              {t("logs.rank.versionOvertake.newOnly")}
            </Text>
            <Switch
              checked={newOnly.value}
              onCheckedChange={newOnly.onChange}
            />
          </Inline>
        )}
      </Inline>

      {rivalFilter && rivalFilter.options.length > 0 && (
        <FilterSelectField filter={rivalFilter} />
      )}

      {versionFilter && versionFilter.options.length > 0 && (
        <FilterSelectField filter={versionFilter} />
      )}

      <Stack
        overflow="hidden"
        gap="none"
        radius="card"
        border="default"
        surface="background"
      >
        {visibleSongs.length === 0 ? (
          <Inline
            gap="none"
            align="center"
            justify="center"
            padding="4xl"
            surface="subtle"
          >
            <Text variant="supporting">{t("logs.rank.empty")}</Text>
          </Inline>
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
                <Separator className="bg-bpim-bg" />
              )}
            </div>
          ))
        )}
      </Stack>

      {pagination.hasMore && (
        <Button
          variant="ghost"
          size="sm"
          foreground="muted"
          hoverBackground="overlay-muted"
          hoverForeground="text"
          onClick={pagination.onLoadMore}
        >
          {tFormat("logs.rank.loadMore", { count: pagination.remainingCount })}
        </Button>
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
    </Stack>
  );
};

export default LogRankView;
