import { useState } from "react";
import { BpiV1 } from "@bpim/bpicalc";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Input } from "@/components/ui/input";
import { BpiCalculator } from "@/lib/bpi";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export interface ScoreSimulatorSongInfo {
  notes: number;
  kaidenAvg: number | null;
  wrScore: number | null;
  coef: number | null;
  /** V2(分布ベース)算出用。ALS対象外・未計算の曲は null */
  mu: number | null;
  sigma: number | null;
  residualVar: number | null;
  hasNewParams: boolean;
}

interface Props extends ScoreSimulatorSongInfo {
  initialScore: number;
}

// 「現行(V1)」は本番実装(BpiCalculator、現在はV2)ではなくレガシーのV1公式を
// 直接使う（比較ページの他の箇所と同じ理由。index.tsx参照）。
const legacyV1 = new BpiV1();

/**
 * EXスコアを入力すると、この楽曲の現行BPI・新BPIをその場で計算して表示する。
 */
export default function ScoreSimulatorCard({
  notes,
  kaidenAvg,
  wrScore,
  coef,
  mu,
  sigma,
  residualVar,
  hasNewParams,
  initialScore,
}: Props) {
  const { t } = useTranslation();
  const [input, setInput] = useState(String(initialScore));

  const exScore = Number(input);
  const isValid = input !== "" && Number.isFinite(exScore) && exScore >= 0;

  const currentBpi = isValid
    ? legacyV1.chart({ notes, kaidenAvg, wrScore, coef }).bpi(exScore)
    : null;
  const newBpi =
    isValid && hasNewParams
      ? BpiCalculator.calc(exScore, {
          notes,
          kaidenAvg,
          wrScore,
          coef,
          mu,
          sigma,
          residualVar,
        })
      : null;

  return (
    <DashboardCard>
      <Text
        as="h3"
        variant="inherit"
        marginBottom="lg"
        size="xs"
        weight="bold"
        transform="uppercase"
        tracking="wide"
        color="muted-foreground"
      >
        {t("newBpi.simulator.title")}
      </Text>
      <Text
        as="label"
        variant="inherit"
        marginBottom="xs"
        display="block"
        size="xs"
        color="muted-foreground"
      >
        {t("newBpi.simulator.inputLabel")}
      </Text>
      <Input
        type="number"
        min={0}
        max={notes * 2}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="mb-4 w-40"
      />
      <Grid gap="xl" columns={2}>
        <div>
          <Text as="div" variant="inherit" size="xs" color="muted-foreground">
            {t("newBpi.table.currentBpi")}
          </Text>
          <Text
            as="div"
            variant="inherit"
            marginTop="xs"
            size="2xl"
            weight="bold"
            color="primary"
          >
            {currentBpi !== null ? currentBpi.toFixed(2) : "—"}
          </Text>
        </div>
        <div>
          <Text as="div" variant="inherit" size="xs" color="muted-foreground">
            {t("newBpi.table.newBpi")}
          </Text>
          <Text
            as="div"
            variant="inherit"
            marginTop="xs"
            size="2xl"
            weight="bold"
            color="amber-500"
          >
            {newBpi !== null
              ? newBpi.toFixed(2)
              : hasNewParams
                ? "—"
                : t("newBpi.table.noParam")}
          </Text>
        </div>
      </Grid>
    </DashboardCard>
  );
}
