import FilterField from "@/components/ui/complex/filter/filter-field";
import SelectControl from "@/components/ui/complex/filter/select-control";
import RadioChoices from "@/components/ui/complex/filter/radio-choices";
import { BPI_LEVEL_OPTIONS } from "@/constants/iidx/bpiDifficulties";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid } from "@/components/ui/complex/layout/layout";

const AnalysisControls = ({
  version,
  onVersionChange,
  rank,
  onRankChange,
  level,
  onLevelChange,
}: {
  version: string;
  onVersionChange: (v: string) => void;
  rank: string;
  onRankChange: (r: string) => void;
  level: string;
  onLevelChange: (l: string) => void;
}) => {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4 shadow-sm backdrop-blur-md">
      <Grid gap="xl" columns={1} smColumns={3}>
        <FilterField label={t("filter.version")}>
          <SelectControl
            label={t("filter.version")}
            value={version}
            onValueChange={onVersionChange}
            tone="background"
            className="h-9 text-xs"
            itemClassName="text-xs"
            options={versionsNonDisabledCollection}
          />
        </FilterField>

        <FilterField label={t("page.arenaAverage.rank")}>
          <SelectControl
            label={t("page.arenaAverage.rank")}
            value={rank}
            onValueChange={onRankChange}
            tone="background"
            className="h-9 text-sm font-bold"
            itemClassName="text-sm font-bold"
            options={A_RANKS.map((r) => ({ value: r, label: r }))}
          />
        </FilterField>

        <FilterField label={t("filter.level")}>
          <RadioChoices
            label={t("filter.level")}
            value={level}
            onValueChange={onLevelChange}
            options={BPI_LEVEL_OPTIONS}
          />
        </FilterField>
      </Grid>
    </div>
  );
};

export default AnalysisControls;
