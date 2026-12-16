import { ReactNode } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

export interface SongParamsInfo {
  /** 現行方式の譜面係数。未設定曲は本番実装のデフォルト値。 */
  coef: number;
  /** ノーツ数×2（両方式共通の入力値）。 */
  m: number;
  /** 皆伝平均スコア（両方式共通の入力値）。 */
  kaidenAvg: number | null;
  /** 歴代全一スコア（両方式共通の入力値）。 */
  wrScore: number | null;
  /** 新方式: この曲のスコア分布の位置パラメータ。 */
  mu: number | null;
  /** 新方式: この曲のスコア分布の弁別力パラメータ。 */
  sigma: number | null;
  /** 新方式: この曲の全一に対応する z 値（BPI100 アンカー）。 */
  z100: number | null;
  /** 新方式: この曲のカーブ指数（BPI↔順位が現行式に乗るようフィットした値）。 */
  k: number | null;
  /** 新方式: BPI0 アンカー（全曲共通の定数）。 */
  z0: number | null;
}

const ParamItem = ({
  label,
  hint,
  value,
  badge,
}: {
  label: string;
  hint: string;
  value: string;
  badge?: string;
}) => (
  <Flex direction="col" gap={0.5} rounded="md" bg="bpim-surface-2" p={2}>
    <Flex as="span" align="center" gap={1} fontSize="xs" color="bpim-muted">
      {label}
      <HelpTooltip label={label}>{hint}</HelpTooltip>
      {badge && (
        <Box asChild ml="auto" fontSize="2xs">
          <Badge variant="outline">{badge}</Badge>
        </Box>
      )}
    </Flex>
    <Text fontFamily="mono" fontSize="sm" tabularNums>
      {value}
    </Text>
  </Flex>
);

const Group = ({
  title,
  titleClass,
  children,
}: {
  title: string;
  titleClass: string;
  children: ReactNode;
}) => (
  <>
    <Text as="p" mb={1} fontSize="xs" fontWeight="bold" className={titleClass}>
      {title}
    </Text>
    <Grid mb={3} cols={{ base: 2, sm: 3 }} gap={2} _last={{ mb: 0 }}>
      {children}
    </Grid>
  </>
);

/**
 * アコーディオン内で、楽曲固有の係数・両方式共通の入力値・新方式の分布パラメータを一覧表示する。各ラベルの ? で意味を確認できる。
 */
export default function SongParamsPanel({
  coef,
  m,
  kaidenAvg,
  wrScore,
  mu,
  sigma,
  z100,
  k,
  z0,
}: SongParamsInfo) {
  const { t } = useTranslation();

  const fmt = (value: number | null, digits = 4) => {
    if (value === null) return t("newBpi.params.noData");
    return Number.isInteger(value) ? String(value) : value.toFixed(digits);
  };

  return (
    <DashCard>
      <Box asChild mb={2}>
        <CardHeader title={t("newBpi.params.title")} />
      </Box>

      <Group
        title={t("newBpi.params.group.current")}
        titleClass="text-bpim-primary"
      >
        <ParamItem
          label={t("newBpi.params.coef.label")}
          hint={t("newBpi.params.coef.hint")}
          value={fmt(coef)}
        />
      </Group>

      <Group
        title={t("newBpi.params.group.common")}
        titleClass="text-muted-foreground"
      >
        <ParamItem
          label={t("newBpi.params.m.label")}
          hint={t("newBpi.params.m.hint")}
          value={fmt(m)}
        />
        <ParamItem
          label={t("newBpi.params.kaidenAvg.label")}
          hint={t("newBpi.params.kaidenAvg.hint")}
          value={fmt(kaidenAvg)}
        />
        <ParamItem
          label={t("newBpi.params.wrScore.label")}
          hint={t("newBpi.params.wrScore.hint")}
          value={fmt(wrScore)}
        />
      </Group>

      <Group title={t("newBpi.params.group.new")} titleClass="text-amber-500">
        <ParamItem
          label={t("newBpi.params.mu.label")}
          hint={t("newBpi.params.mu.hint")}
          value={fmt(mu)}
        />
        <ParamItem
          label={t("newBpi.params.sigma.label")}
          hint={t("newBpi.params.sigma.hint")}
          value={fmt(sigma)}
        />
        <ParamItem
          label={t("newBpi.params.z100.label")}
          hint={t("newBpi.params.z100.hint")}
          value={fmt(z100)}
        />
        <ParamItem
          label={t("newBpi.params.k.label")}
          hint={t("newBpi.params.k.hint")}
          value={fmt(k)}
        />
        <ParamItem
          label={t("newBpi.params.z0.label")}
          hint={t("newBpi.params.z0.hint")}
          value={fmt(z0)}
          badge={t("newBpi.params.sharedConstant")}
        />
      </Group>
    </DashCard>
  );
}
