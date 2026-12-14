import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getDJRank } from "@/utils/songs/djRank";
import DeltaCell from "./DeltaCell";
import Text from "@/components/ui/complex/typography/text";

export interface ScoreRateRow {
  /** スコアレート(%)。下限行はBPI0相当(皆伝平均)のレート。 */
  rate: number;
  /** 下限行(BPI0相当)かどうか */
  isBpi0Anchor: boolean;
  exScore: number;
  current: number | null;
  new: number | null;
}

/** 90%未満は小数まで、90%以降(1%刻み・0.5%刻み)は整数部+必要な分だけ表示する。 */
const formatRate = (rate: number) => {
  const rounded = Math.round(rate * 100) / 100;
  return Number.isInteger(rounded)
    ? `${rounded}`
    : `${rounded.toFixed(2).replace(/0$/, "")}`;
};

/**
 * getDJRank の mode:"current" 単独だとAAA〜MAX間の表記が単調に見えない区間があるため、current/next のうち差分が小さい方を選ぶ。
 * 1列表示で単調な表記にするための選択であり、データの意味は変えない。
 */
const getBestDJRank = (exScore: number, maxScore: number): string => {
  const modes = ["current", "next"] as const;
  const candidates = modes.map((mode) => ({
    label: getDJRank(exScore, maxScore, { mode, output: "label" }),
    value: Number(getDJRank(exScore, maxScore, { mode, output: "value" })),
  }));
  const best = candidates.reduce((a, b) => (b.value < a.value ? b : a));
  return `${best.label}${best.value}`;
};

export default function ScoreRateTable({
  rows,
  maxScore,
}: {
  rows: ScoreRateRow[];
  maxScore: number;
}) {
  const { t } = useTranslation();
  return (
    <DashboardCard className="p-0">
      <Text
        as="h3"
        variant="inherit"
        size="xs"
        weight="bold"
        transform="uppercase"
        tracking="wide"
        color="muted-foreground"
        padding="lg"
      >
        {t("newBpi.chart.tableTitle")}
      </Text>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("newBpi.chart.table.scoreRate")}</TableHead>
            <TableHead className="text-right">
              {t("newBpi.table.exScore")}
            </TableHead>
            <TableHead className="text-right">
              {t("newBpi.chart.table.djRank")}
            </TableHead>
            <TableHead className="text-right">
              {t("newBpi.table.currentBpi")}
            </TableHead>
            <TableHead className="text-right">
              {t("newBpi.table.newBpi")}
            </TableHead>
            <TableHead className="text-right">
              {t("newBpi.table.delta")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.rate}>
              <TableCell className="font-medium">
                {formatRate(row.rate)}%
                {row.isBpi0Anchor && (
                  <Text
                    as="span"
                    variant="inherit"
                    marginStart="xs"
                    size="10px"
                    color="muted-foreground"
                  >
                    ({t("newBpi.chart.table.bpi0Anchor")})
                  </Text>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {row.exScore}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                {getBestDJRank(row.exScore, maxScore)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {row.current !== null ? row.current.toFixed(2) : "—"}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {row.new !== null
                  ? row.new.toFixed(2)
                  : t("newBpi.table.noParam")}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                <DeltaCell
                  delta={
                    row.current !== null && row.new !== null
                      ? row.new - row.current
                      : null
                  }
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </DashboardCard>
  );
}
