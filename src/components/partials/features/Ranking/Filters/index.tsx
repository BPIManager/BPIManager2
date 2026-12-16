import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { JAPAN_PREFECTURES } from "@/constants/iidx/rankingPrefectures";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";

interface RankingFiltersProps {
  version: { value: string; onChange: (v: string) => void };
  category: {
    value: string;
    onChange: (c: string) => void;
    options: { value: string; label: string }[];
    /** 最新バージョン以外ではtotalBpi/songs以外の選択肢を隠す */
    isLatestVersion: boolean;
    /** topranker(県別保持数)のデータがあるバージョンのときだけ県別保持数の選択肢を出す */
    hasTopRankers: boolean;
  };
  /** 指定した場合のみエリア/アリーナクラスの絞り込み行を表示する(totalBpiカテゴリ専用) */
  areaArenaFilter?: {
    area: string;
    onAreaChange: (v: string) => void;
    arenaClass: string;
    onArenaClassChange: (v: string) => void;
  };
}

/**
 * ランキングのバージョン/カテゴリ選択と、totalBpiカテゴリ限定の
 * エリア/アリーナクラス絞り込みをまとめたフィルターUI。
 */
const RankingFilters = ({
  version,
  category,
  areaArenaFilter,
}: RankingFiltersProps) => {
  const { t } = useTranslation();

  return (
    <DashCard padding="md" gap={3}>
      <Flex gap={3}>
        <Box asChild flex={1}>
          <FilterField
            label={t("filter.label.version")}
            htmlFor="ranking-version"
          >
            <Select value={version.value} onValueChange={version.onChange}>
              <Box asChild w="full" h={9} tone="default">
                <SelectTrigger id="ranking-version">
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box asChild tone="default">
                <SelectContent>
                  {versionsNonDisabledCollection.map((v) => (
                    <SelectItem key={v.value} value={v.value}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </FilterField>
        </Box>

        <Box asChild flex={1}>
          <FilterField
            label={t("filter.label.category")}
            htmlFor="ranking-category"
          >
            <Select value={category.value} onValueChange={category.onChange}>
              <Box asChild w="full" h={9} tone="default">
                <SelectTrigger id="ranking-category">
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box asChild tone="default">
                <SelectContent>
                  {category.options
                    .filter((c) =>
                      c.value === "topRankers"
                        ? category.hasTopRankers
                        : category.isLatestVersion ||
                          c.value === "totalBpi" ||
                          c.value === "songs",
                    )
                    .map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Box>
            </Select>
          </FilterField>
        </Box>
      </Flex>

      {areaArenaFilter && (
        <Flex gap={3}>
          <Box asChild flex={1}>
            <FilterField
              label={t("ranking.filter.area")}
              htmlFor="ranking-area"
            >
              <Select
                value={areaArenaFilter.area || "all"}
                onValueChange={areaArenaFilter.onAreaChange}
              >
                <Box asChild w="full" h={9} tone="default">
                  <SelectTrigger id="ranking-area">
                    <SelectValue />
                  </SelectTrigger>
                </Box>
                <Box asChild tone="default">
                  <SelectContent>
                    <SelectItem value="all">{t("ranking.filter.all")}</SelectItem>
                    {JAPAN_PREFECTURES.map((pref) => (
                      <SelectItem key={pref} value={pref}>
                        {pref}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Box>
              </Select>
            </FilterField>
          </Box>

          <Box asChild flex={1}>
            <FilterField
              label={t("ranking.filter.arenaClass")}
              htmlFor="ranking-arena-class"
            >
              <Select
                value={areaArenaFilter.arenaClass || "all"}
                onValueChange={areaArenaFilter.onArenaClassChange}
              >
                <Box asChild w="full" h={9} tone="default">
                  <SelectTrigger id="ranking-arena-class">
                    <SelectValue />
                  </SelectTrigger>
                </Box>
                <Box asChild tone="default">
                  <SelectContent>
                    <SelectItem value="all">{t("ranking.filter.all")}</SelectItem>
                    {ARENA_RANK_ORDER.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Box>
              </Select>
            </FilterField>
          </Box>
        </Flex>
      )}
    </DashCard>
  );
};

export default RankingFilters;
