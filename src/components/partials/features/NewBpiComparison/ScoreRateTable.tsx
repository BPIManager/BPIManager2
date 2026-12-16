import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getDJRank } from "@/utils/songs/djRank";
import DeltaCell from "./DeltaCell";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box asChild p={0}>
      <DashCard>
        <Text as="h3" p={3} fontSize="sm" fontWeight="bold" color="bpim-text">
          {t("newBpi.chart.tableTitle")}
        </Text>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("newBpi.chart.table.scoreRate")}</TableHead>
              <Box asChild textAlign="right">
                <TableHead>{t("newBpi.table.exScore")}</TableHead>
              </Box>
              <Box asChild textAlign="right">
                <TableHead>{t("newBpi.chart.table.djRank")}</TableHead>
              </Box>
              <Box asChild textAlign="right">
                <TableHead>{t("newBpi.table.currentBpi")}</TableHead>
              </Box>
              <Box asChild textAlign="right">
                <TableHead>{t("newBpi.table.newBpi")}</TableHead>
              </Box>
              <Box asChild textAlign="right">
                <TableHead>{t("newBpi.table.delta")}</TableHead>
              </Box>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.rate}>
                <Box asChild fontWeight="medium">
                  <TableCell>
                    {formatRate(row.rate)}%
                    {row.isBpi0Anchor && (
                      <Text ml={1} fontSize="2xs" color="bpim-muted">
                        ({t("newBpi.chart.table.bpi0Anchor")})
                      </Text>
                    )}
                  </TableCell>
                </Box>
                <Box asChild textAlign="right" tabularNums>
                  <TableCell>{row.exScore}</TableCell>
                </Box>
                <Box
                  asChild
                  textAlign="right"
                  fontFamily="mono"
                  fontSize="xs"
                  tabularNums
                  color="bpim-muted"
                >
                  <TableCell>{getBestDJRank(row.exScore, maxScore)}</TableCell>
                </Box>
                <Box asChild textAlign="right" tabularNums>
                  <TableCell>
                    {row.current !== null ? row.current.toFixed(2) : "—"}
                  </TableCell>
                </Box>
                <Box asChild textAlign="right" tabularNums>
                  <TableCell>
                    {row.new !== null
                      ? row.new.toFixed(2)
                      : t("newBpi.table.noParam")}
                  </TableCell>
                </Box>
                <Box asChild textAlign="right" tabularNums>
                  <TableCell>
                    <DeltaCell
                      delta={
                        row.current !== null && row.new !== null
                          ? row.new - row.current
                          : null
                      }
                    />
                  </TableCell>
                </Box>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DashCard>
    </Box>
  );
}
