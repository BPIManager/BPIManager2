import SelectControl from "@/components/ui/complex/filter/select-control";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { JAPAN_PREFECTURES } from "@/constants/iidx/rankingPrefectures";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import FilterField from "@/components/ui/complex/filter/filter-field";
import { getFilterLabels } from "@/components/ui/complex/filter/filter-labels";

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
  const { t, locale } = useTranslation();
  const labels = getFilterLabels(locale);

  return (
    <DashboardCard className="mb-4">
      <Stack gap="xl">
        <Inline gap="lg" align="stretch">
          <div className="min-w-0 flex-1">
            <FilterField label={labels.version}>
              <SelectControl
                value={version.value}
                onValueChange={version.onChange}
                label={labels.version}
                tone="background"
                className="w-full h-9"
                options={versionsNonDisabledCollection}
              />
            </FilterField>
          </div>

          <div className="min-w-0 flex-1">
            <FilterField label={t("ranking.filter.category")}>
              <SelectControl
                value={category.value}
                onValueChange={category.onChange}
                label={t("ranking.filter.category")}
                tone="background"
                className="w-full h-9"
                options={category.options
                .filter((c) =>
                  c.value === "topRankers"
                    ? category.hasTopRankers
                    : category.isLatestVersion ||
                    c.value === "totalBpi" ||
                    c.value === "songs",
                )}
              />
            </FilterField>
          </div>
        </Inline>

        {areaArenaFilter && (
          <Inline gap="lg" align="stretch">
            <div className="min-w-0 flex-1">
              <FilterField label={t("ranking.filter.area")}>
                <SelectControl
                  value={areaArenaFilter.area || "all"}
                  onValueChange={areaArenaFilter.onAreaChange}
                  label={t("ranking.filter.area")}
                  tone="background"
                  className="w-full h-9"
                  options={[
                    { value: "all", label: t("ranking.filter.all") },
                    ...JAPAN_PREFECTURES.map((pref) => ({ value: pref, label: pref })),
                  ]}
                />
              </FilterField>
            </div>

            <div className="min-w-0 flex-1">
              <FilterField label={t("ranking.filter.arenaClass")}>
                <SelectControl
                  value={areaArenaFilter.arenaClass || "all"}
                  onValueChange={areaArenaFilter.onArenaClassChange}
                  label={t("ranking.filter.arenaClass")}
                  tone="background"
                  className="w-full h-9"
                  options={[
                    { value: "all", label: t("ranking.filter.all") },
                    ...ARENA_RANK_ORDER.map((cls) => ({ value: cls, label: cls })),
                  ]}
                />
              </FilterField>
            </div>
          </Inline>
        )}
      </Stack>
    </DashboardCard>
  );
};

export default RankingFilters;
