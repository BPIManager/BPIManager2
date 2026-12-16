import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Grid from "@/components/ui/complex/layout/box/grid";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

export interface FormulaSongInfo {
  m: number;
  kaidenAvg: number | null;
  wrScore: number | null;
  coef: number;
  mu: number | null;
  sigma: number | null;
  /** 全曲共通のBPI0アンカー(アリーナA帯在籍者の潜在能力a_iの中央値) */
  z0: number | null;
  /** この曲の全一に対応するz値(BPI100のアンカー。原典の定義維持のため曲ごと) */
  z100: number | null;
  /** この曲の実効カーブ指数 k = clamp(gamma × coef)。 */
  k: number | null;
}

/**
 * 選択中の楽曲について、現行方式・新方式それぞれの計算式に
 * 実際の定数(m/皆伝平均/全一/coef、mu/sigma/z0/z100/k)を当てはめて表示する。
 */
export default function FormulaCard({
  m,
  kaidenAvg,
  wrScore,
  coef,
  mu,
  sigma,
  z0,
  z100,
  k,
}: FormulaSongInfo) {
  const { t } = useTranslation();

  return (
    <DashCard gap={3}>
      <Box asChild>
        <CardHeader title={t("newBpi.formula.title")} />
      </Box>
      <Grid cols={{ base: 1, md: 2 }} gap={4}>
        <Flex direction="col" gap={1}>
          <Text as="p" textStyle="bodyStrong" tone="primary">
            {t("newBpi.formula.currentTitle")}
          </Text>
          <Surface
            variant="tint"
            padding="md"
            as="pre"
            overflowX="auto"
            textStyle="body"
            prose
            whitespace="pre-wrap"
          >
            {`m = ${m} (ノーツ数×2)
皆伝平均 k = ${kaidenAvg ?? "—"}
全一 z = ${wrScore ?? "—"}
coef = ${coef}

PGF(j) = 1 + (j/m − 0.5) / (1 − j/m)
BPI(s) = sign(s−k) × 100 × |ln(PGF(s)/PGF(k)) / ln(PGF(z)/PGF(k))|^coef`}
          </Surface>
        </Flex>
        <Flex direction="col" gap={1}>
          <Text as="p" textStyle="bodyStrong" tone="warning">
            {t("newBpi.formula.newTitle")}
          </Text>
          {mu !== null &&
          sigma !== null &&
          z0 !== null &&
          z100 !== null &&
          k !== null ? (
            <Surface
              variant="tint"
              padding="md"
              as="pre"
              overflowX="auto"
              textStyle="body"
              prose
              whitespace="pre-wrap"
            >
              {`mu = ${mu}
sigma = ${sigma}
z0 = ${z0.toFixed(4)} (全曲共通。アリーナA帯在籍者の潜在能力の中央値。BPI0のアンカー)
z100 = ${z100.toFixed(4)} (この曲の全一${wrScore}のz値。BPI100のアンカー)
k = ${k.toFixed(4)} (実効カーブ指数 = clamp(gamma × coef))

t(s) = −ln(m − s)
z(s) = (t(s) − mu) / sigma
BPI(s) = sign(z−z0) × 100 × |(z(s) − z0) / (z100 − z0)|^k　※下限−15でクランプ
※ BPI100=全一という原典の定義は曲ごとに維持しつつ、BPI0は全曲共通の定数
　 (アリーナA帯在籍者の実力を基準にした潜在能力の中央値)を使うハイブリッド。
　 kは gamma(全一が曲間で極端に遠い/近い曲の歪み補正、全曲同じ式で算出)と
　 coef(BPI定義 BpiCalculator の per-song カーブ指数)の積`}
            </Surface>
          ) : (
            <Text as="p" textStyle="body" tone="muted">
              {t("newBpi.formula.noParam")}
            </Text>
          )}
        </Flex>
      </Grid>
    </DashCard>
  );
}
