import FilterField from "@/components/ui/complex/filter/filter-field";
import SelectControl from "@/components/ui/complex/filter/select-control";
import Text from "@/components/ui/complex/typography/text";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Inline } from "@/components/ui/complex/layout/layout";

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
          <RadioGroup
            aria-label={t("filter.level")}
            value={level}
            onValueChange={onLevelChange}
            className="flex h-9 items-center gap-8"
          >
            {["11", "12"].map((lv) => (
              <Inline key={lv} gap="md" align="center">
                <RadioGroupItem
                  value={lv}
                  id={`analysis-lv-${lv}`}
                  className="border-bpim-primary"
                />
                <Text
                  as="label"
                  htmlFor={`analysis-lv-${lv}`}
                  cursor="pointer"
                  size="sm"
                  weight="bold"
                  color="text"
                >
                  ☆{lv}
                </Text>
              </Inline>
            ))}
          </RadioGroup>
        </FilterField>
      </Grid>
    </div>
  );
};

export default AnalysisControls;
