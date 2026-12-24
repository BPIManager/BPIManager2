import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import AaaTile, {
  type AaaTileStep,
} from "@/components/ui/complex/iidx/aaa-tile/aaa-tile";
import { useTranslation } from "@/hooks/common/useTranslation";
import { AAA_TABLE_MOCK } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Grid from "@/components/ui/complex/layout/box/grid";

/** 見本はスコアだけを持つため、差の段は理論値に対する割合で決める */
const getStep = (my: number, target: number, maxScore: number): AaaTileStep => {
  if (my === 0) return "none";
  const gapPct = ((my - target) / maxScore) * 100;
  if (gapPct < -5) return "behind";
  if (gapPct < 0) return "near";
  if (gapPct <= 5) return "even";
  return "ahead";
};

const formatGap = (my: number, target: number) => {
  if (my === 0) return "-";
  const gap = my - target;
  return gap > 0 ? `+${gap}` : String(gap);
};

export const MockAaaTable = () => {
  const { t } = useTranslation();

  return (
    <DashCard gap={4}>
      <CardHeader title={t("login.showcase.aaa.chartTitle")} />
      <Grid cols={{ base: 2, sm: 3 }} gap={2}>
        {AAA_TABLE_MOCK.map((item) => (
          <AaaTile
            key={item.title}
            step={getStep(item.my, item.target, item.maxScore)}
            title={item.title}
            difficulty={item.difficulty}
            gap={formatGap(item.my, item.target)}
            target={{ label: t("aaa.filter.goal"), value: item.target }}
            mine={{ label: "EX", value: item.my > 0 ? item.my : "-" }}
          />
        ))}
      </Grid>
    </DashCard>
  );
};
