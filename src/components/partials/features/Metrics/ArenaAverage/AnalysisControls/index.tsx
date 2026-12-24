import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Grid from "@/components/ui/complex/layout/box/grid";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";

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
    <Grid cols={{ base: 2, sm: 3 }} gap={2}>
      <Box colSpan={{ base: 2, sm: 1 }}>
        <FilterSelect
          label={t("filter.label.version")}
          value={version}
          onValueChange={onVersionChange}
          options={versionsNonDisabledCollection}
        />
      </Box>
      <FilterSelect
        label={t("page.arenaAverage.rank")}
        value={rank}
        onValueChange={onRankChange}
        options={A_RANKS.map((r) => ({ value: r, label: r }))}
      />
      <FilterSelect
        label={t("filter.label.level")}
        value={level}
        onValueChange={onLevelChange}
        options={["12", "11"].map((lv) => ({ value: lv, label: `☆${lv}` }))}
      />
    </Grid>
  );
};

export default AnalysisControls;
