import { useState } from "react";
import { BpiV1 } from "@bpim/bpicalc";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Input } from "@/components/ui/input";
import { BpiCalculator } from "@/lib/bpi";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Grid from "@/components/ui/complex/layout/box/grid";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <DashCard gap={4}>
      <Box asChild>
        <CardHeader title={t("newBpi.simulator.title")} />
      </Box>
      <Text as="label" display="block" textStyle="body" tone="muted">
        {t("newBpi.simulator.inputLabel")}
      </Text>
      <Box asChild w={40}>
        <Input
          type="number"
          min={0}
          max={notes * 2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </Box>
      <Grid cols={2} gap={4}>
        <Flex direction="col" gap={1}>
          <Box textStyle="body" tone="muted">
            {t("newBpi.table.currentBpi")}
          </Box>
          <Box textStyle="display" tone="primary">
            {currentBpi !== null ? currentBpi.toFixed(2) : "—"}
          </Box>
        </Flex>
        <Flex direction="col" gap={1}>
          <Box textStyle="body" tone="muted">
            {t("newBpi.table.newBpi")}
          </Box>
          <Box textStyle="display" tone="warning">
            {newBpi !== null
              ? newBpi.toFixed(2)
              : hasNewParams
                ? "—"
                : t("newBpi.table.noParam")}
          </Box>
        </Flex>
      </Grid>
    </DashCard>
  );
}
