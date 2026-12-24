import Grid from "@/components/ui/complex/layout/box/grid";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { JAPAN_PREFECTURES } from "@/constants/iidx/rankingPrefectures";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";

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
  const allOf = (name: string) => `${name}: ${t("ranking.filter.all")}`;

  return (
    <Grid cols={2} gap={2}>
      <FilterSelect
        label={t("filter.label.version")}
        value={version.value}
        onValueChange={version.onChange}
        options={versionsNonDisabledCollection}
      />
      <FilterSelect
        label={t("filter.label.category")}
        value={category.value}
        onValueChange={category.onChange}
        options={category.options.filter((c) =>
          c.value === "topRankers"
            ? category.hasTopRankers
            : category.isLatestVersion ||
              c.value === "totalBpi" ||
              c.value === "songs",
        )}
      />
      {areaArenaFilter && (
        <>
          <FilterSelect
            label={t("ranking.filter.area")}
            value={areaArenaFilter.area || "all"}
            onValueChange={areaArenaFilter.onAreaChange}
            options={[
              { value: "all", label: allOf(t("ranking.filter.area")) },
              ...JAPAN_PREFECTURES.map((p) => ({ value: p, label: p })),
            ]}
          />
          <FilterSelect
            label={t("ranking.filter.arenaClass")}
            value={areaArenaFilter.arenaClass || "all"}
            onValueChange={areaArenaFilter.onArenaClassChange}
            options={[
              { value: "all", label: allOf(t("ranking.filter.arenaClass")) },
              ...ARENA_RANK_ORDER.map((c) => ({ value: c, label: c })),
            ]}
          />
        </>
      )}
    </Grid>
  );
};

export default RankingFilters;
